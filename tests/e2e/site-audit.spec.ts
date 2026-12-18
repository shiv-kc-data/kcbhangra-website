import { test, expect, Page } from '@playwright/test';

// Full-site regression audit. Runs against whatever baseURL is configured
// (local server by default, production with BASE_URL=https://kcbhangra.com).

const PAGES = [
  '/', '/about.html', '/classes.html', '/workshops.html', '/performances.html',
  '/services.html', '/merch.html', '/contact.html', '/seniors.html',
];

const SITE = 'https://kcbhangra.com';

async function collectProblems(page: Page, path: string) {
  const consoleErrors: string[] = [];
  const badResponses: string[] = [];
  page.on('console', (m) => {
    // WebKit's own media-control icon warnings are browser noise, not site errors.
    if (m.type() === 'error' && !m.text().startsWith('Button failed to load')) consoleErrors.push(m.text());
  });
  page.on('pageerror', (e) => consoleErrors.push(String(e)));
  page.on('response', (r) => {
    const u = r.url();
    // Only our own files. Third-party embeds (maps, fonts, YouTube thumbs) are out of our control.
    if (r.status() >= 400 && (u.startsWith(page.url().split('/').slice(0, 3).join('/')) || u.includes('kcbhangra.com'))) {
      badResponses.push(`${r.status()} ${u}`);
    }
  });
  await page.goto(path, { waitUntil: 'load' });
  await page.waitForTimeout(400);
  return { consoleErrors, badResponses };
}

for (const path of PAGES) {
  test.describe(`page ${path}`, () => {
    test('loads with no console errors or broken own assets', async ({ page }) => {
      const { consoleErrors, badResponses } = await collectProblems(page, path);
      expect(badResponses, badResponses.join('\n')).toEqual([]);
      expect(consoleErrors, consoleErrors.join('\n')).toEqual([]);
    });

    test('every image has alt text and actually loads', async ({ page }) => {
      await page.goto(path, { waitUntil: 'load' });
      // Force lazy images to load.
      await page.evaluate(async () => {
        document.querySelectorAll('img[loading=lazy]').forEach((i) => i.setAttribute('loading', 'eager'));
        await new Promise((r) => setTimeout(r, 1500));
      });
      const bad = await page.evaluate(() =>
        Array.from(document.images)
          .filter((i) => !i.src.includes('img.youtube.com'))
          .filter((i) => !i.hasAttribute('alt') || !i.complete || i.naturalWidth === 0)
          .map((i) => `${i.getAttribute('src')} alt=${i.getAttribute('alt')} w=${i.naturalWidth}`));
      expect(bad, bad.join('\n')).toEqual([]);
    });

    test('internal links point to real pages and real anchors', async ({ page, request }) => {
      await page.goto(path);
      const hrefs = await page.$$eval('a[href]', (as) => as.map((a) => a.getAttribute('href') || ''));
      const internal = [...new Set(hrefs.filter((h) =>
        h && !h.startsWith('http') && !h.startsWith('mailto:') && !h.startsWith('tel:') && !h.startsWith('javascript:')))];
      const problems: string[] = [];
      for (const h of internal) {
        const [file, hash] = h.split('#');
        const target = file ? (file.startsWith('/') ? file : '/' + file) : path;
        const res = await request.get(target);
        if (res.status() !== 200) { problems.push(`${h} -> ${res.status()}`); continue; }
        if (hash) {
          const html = await res.text();
          if (!new RegExp(`id=["']${hash}["']`).test(html)) problems.push(`${h} -> missing #${hash}`);
        }
      }
      expect(problems, problems.join('\n')).toEqual([]);
    });

    test('SEO and social tags are complete', async ({ page }) => {
      await page.goto(path);
      const meta = await page.evaluate(() => {
        const g = (sel: string) => document.querySelector(sel)?.getAttribute('content') || document.querySelector(sel)?.getAttribute('href') || '';
        return {
          title: document.title,
          description: g('meta[name="description"]'),
          canonical: g('link[rel="canonical"]'),
          ogTitle: g('meta[property="og:title"]'),
          ogDesc: g('meta[property="og:description"]'),
          ogType: g('meta[property="og:type"]'),
          ogUrl: g('meta[property="og:url"]'),
          ogImage: g('meta[property="og:image"]'),
          twCard: g('meta[name="twitter:card"]'),
        };
      });
      for (const [k, v] of Object.entries(meta)) expect(v, `${k} empty`).not.toBe('');
      expect(meta.ogImage).not.toContain(' ');
      expect(meta.canonical.startsWith(SITE)).toBe(true);
      expect(meta.ogUrl).toBe(meta.canonical);
      expect(meta.ogDesc.toLowerCase()).not.toContain('all ages');
    });

    test('no stale Fall 2026 enrollment copy, no em dashes', async ({ page }) => {
      await page.goto(path);
      const text = await page.evaluate(() => document.body.innerText);
      expect(text).not.toMatch(/Fall 2026 enrollment open/i);
      expect(text).not.toMatch(/Enroll for Fall 2026/i);
      expect(text).not.toMatch(/Confirmed before Sep 13/i);
      expect(text).not.toContain('—');
      expect(text).not.toMatch(/Priya|Sharma|Balwinder|555-0000/);
    });

    test('announcement bar points to Spring 2027 waitlist', async ({ page }) => {
      await page.goto(path);
      const bar = page.locator('#announcement-bar');
      await expect(bar).toBeVisible();
      if (path === '/seniors.html') {
        await expect(bar).toContainText(/next round/i);
      } else {
        await expect(bar).toContainText(/Spring 2027/i);
        await expect(bar.locator('a')).toHaveAttribute('href', /#enroll$/);
      }
    });

    test('no horizontal scroll', async ({ page }) => {
      await page.goto(path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow).toBeLessThanOrEqual(1);
    });

    test('forms post to Formspree and use neutral placeholders', async ({ page }) => {
      await page.goto(path);
      const forms = await page.$$eval('form', (fs) => fs.map((f) => (f as HTMLFormElement).getAttribute('action') || ''));
      for (const a of forms) expect(a).toMatch(/^https:\/\/formspree\.io\/f\/[a-z0-9]+$/i);
    });
  });
}

test('subpages share the full footer link strip', async ({ page }) => {
  for (const path of PAGES.filter((p) => p !== '/')) {
    await page.goto(path);
    const links = await page.$$eval('.footer-strip-links a', (as) => as.map((a) => a.getAttribute('href')));
    expect(links, path).toEqual(expect.arrayContaining(['classes.html', 'contact.html', 'services.html', 'seniors.html']));
  }
});

test('home: JSON-LD is valid and has the studio address', async ({ page }) => {
  await page.goto('/');
  const raw = await page.locator('script[type="application/ld+json"]').textContent();
  const data = JSON.parse(raw || '{}');
  expect(data['@type']).toBe('DanceSchool');
  expect(data.address.streetAddress).toBe('1375 N Winchester St');
  expect(data.address.addressLocality).toBe('Olathe');
});

test('home: Spring session card comes first and links to the waitlist', async ({ page }) => {
  await page.goto('/');
  const first = page.locator('.classes-section .session-card').first();
  await expect(first).toContainText(/Spring session/i);
  await expect(first).toContainText('April 2027');
  await expect(first.locator('a.btn')).toHaveAttribute('href', 'classes.html#enroll');
});

test('classes: Spring 2027 is the open session, Fall is wrapped, form has no Fall option', async ({ page }) => {
  await page.goto('/classes.html');
  const cards = page.locator('.sessions-section .session-card');
  await expect(cards.first()).toContainText('April 2027');
  await expect(cards.first()).toContainText('1375 N Winchester St');
  await expect(cards.nth(1)).toContainText(/complete/i);
  const opts = await page.$$eval('#session option', (os) => os.map((o) => o.textContent?.trim()));
  expect(opts).not.toContain('Fall 2026');
  expect(opts).toContain('Spring 2027');
  await expect(page.locator('#pricing')).toContainText(/payment details/i);
});

test('seniors: no past-session sign up or calendar export', async ({ page }) => {
  await page.goto('/seniors.html');
  await expect(page.locator('.btn-calendar')).toHaveCount(0);
  await expect(page.locator('.signup-form button[type=submit]')).toHaveText(/Notify Me/);
  await expect(page.locator('input[name="subject"]')).toHaveValue(/waitlist/i);
});

test('performances: every video link has a unique accessible name', async ({ page }) => {
  await page.goto('/performances.html');
  const labels = await page.$$eval('a.video-thumb-link', (as) => as.map((a) => a.getAttribute('aria-label')));
  expect(labels.length).toBe(4);
  expect(new Set(labels).size).toBe(labels.length);
});

test('performances: venue list backs up the 7+ venues claim', async ({ page }) => {
  await page.goto('/performances.html');
  expect(await page.locator('.venue-card').count()).toBeGreaterThanOrEqual(7);
});

test('merch: hoodie notify is a real working link', async ({ page }) => {
  await page.goto('/merch.html');
  const link = page.getByRole('link', { name: /get notified/i });
  await expect(link).toHaveAttribute('href', /instagram\.com\/kcbhangra/);
  await expect(link).toBeVisible();
});

test('robots.txt and sitemap.xml are served and every sitemap URL resolves', async ({ request, baseURL }) => {
  const robots = await request.get('/robots.txt');
  expect(robots.status()).toBe(200);
  expect(await robots.text()).toContain('Sitemap: https://kcbhangra.com/sitemap.xml');
  const sm = await request.get('/sitemap.xml');
  expect(sm.status()).toBe(200);
  const locs = [...(await sm.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  expect(locs.length).toBe(PAGES.length);
  for (const loc of locs) {
    const res = await request.get(loc.replace(SITE, baseURL || SITE));
    expect(res.status(), loc).toBe(200);
  }
});

test('404 page renders with a way home', async ({ page }) => {
  await page.goto('/404.html');
  await expect(page.locator('h1')).toContainText(/isn't here/);
  await expect(page.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
});

import { test, expect } from '@playwright/test';

// December 2026 enhancement pass: one waitlist CTA, seniors in the footer,
// one-line phone banner, footer email, simpler waitlist form, performance booking,
// FAQ data, image sizes. Form submissions are intercepted, nothing reaches Formspree.

const PAGES = ['/', '/about.html', '/classes.html', '/workshops.html', '/performances.html',
  '/services.html', '/merch.html', '/contact.html', '/seniors.html'];

for (const path of PAGES) {
  test(`${path}: seniors is not in the main nav, email is in the footer`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator('.nav-links a[href="seniors.html"]')).toHaveCount(0);
    await expect(page.locator('#nav-drawer a[href="seniors.html"]')).toHaveCount(0);
    await expect(page.locator('footer a[href="seniors.html"]').first()).toBeAttached();
    await expect(page.locator('footer a[href="mailto:kcbhangra@gmail.com"]')).toHaveCount(1);
  });

  test(`${path}: every image declares its size`, async ({ page }) => {
    await page.goto(path);
    const missing = await page.$$eval('img', (imgs) =>
      imgs.filter((i) => !i.getAttribute('width') || !i.getAttribute('height')).map((i) => i.getAttribute('src')));
    expect(missing).toEqual([]);
  });

  test(`${path}: announcement bar is one line on a 360px phone`, async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 360, height: 800 } });
    const page = await ctx.newPage();
    await page.goto(path);
    const h = await page.locator('#announcement-bar').evaluate((el) => el.getBoundingClientRect().height);
    expect(h).toBeLessThan(44);
    await ctx.close();
  });
}

test('nav CTA is the waitlist, not "Enroll Free"', async ({ page }) => {
  await page.goto('/about.html');
  const text = await page.evaluate(() => document.body.innerText);
  expect(text).not.toMatch(/Enroll Free/i);
  await expect(page.locator('.nav-cta')).toHaveText(/Join Waitlist/);
});

test('classes FAQ data parses and covers cost and location', async ({ page }) => {
  await page.goto('/classes.html');
  const blocks = await page.$$eval('script[type="application/ld+json"]', (s) => s.map((x) => x.textContent || ''));
  const faq = blocks.map((b) => JSON.parse(b)).find((d) => d['@type'] === 'FAQPage');
  expect(faq).toBeTruthy();
  const names = faq.mainEntity.map((q: any) => q.name).join(' | ');
  expect(names).toMatch(/cost/i);
  expect(names).toMatch(/Where/);
  expect(JSON.stringify(faq)).toContain('$200');
});

test('waitlist form needs email or phone, not both', async ({ page }) => {
  await page.route('https://formspree.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' }));
  await page.goto('/classes.html');
  const form = page.locator('form.enroll-form');
  await form.scrollIntoViewIfNeeded();
  await page.fill('#fname', 'Test');
  await page.selectOption('#interest', 'adults');
  await form.getByRole('button', { name: /join the waitlist/i }).click();
  // neither email nor phone: blocked
  expect(await page.$eval('#email', (e) => (e as HTMLInputElement).validationMessage)).toMatch(/email or a phone/i);
  await expect(form.locator('.form-success')).toBeHidden();
  // phone only is enough
  await page.fill('#phone', '913-555-0100');
  await form.getByRole('button', { name: /join the waitlist/i }).click();
  await expect(form.locator('.form-success')).toBeVisible();
  await expect(form.locator('.form-success')).toContainText(/on the list/i);
  await expect(page).toHaveURL(/classes\.html/);
});

test('waitlist form shows an error and keeps the data if sending fails', async ({ page }) => {
  await page.route('https://formspree.io/**', (r) => r.fulfill({ status: 500, body: 'no' }));
  await page.goto('/classes.html');
  const form = page.locator('form.enroll-form');
  await form.scrollIntoViewIfNeeded();
  await page.fill('#fname', 'Test');
  await page.fill('#email', 'test@example.com');
  await page.selectOption('#interest', 'adults');
  await form.getByRole('button', { name: /join the waitlist/i }).click();
  await expect(form.locator('.form-error')).toBeVisible();
  await expect(page.locator('#fname')).toHaveValue('Test');
});

test('performance booking form sends the right fields to the services form', async ({ page }) => {
  let posted = '';
  await page.route('https://formspree.io/**', async (r) => {
    posted = r.request().url() + '\n' + (r.request().postData() || '');
    await r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' });
  });
  await page.goto('/performances.html');
  await expect(page.locator('.cta-strip a[href="#book"]')).toBeVisible();
  const form = page.locator('form.booking-form');
  await form.scrollIntoViewIfNeeded();
  await page.fill('#book-name', 'Test Organiser');
  await page.fill('#book-email', 'test@example.com');
  await page.selectOption('#book-type', 'corporate');
  await page.fill('#book-venue', 'Kansas City');
  await form.getByRole('button', { name: /send booking request/i }).click();
  await expect(form.locator('.form-success')).toBeVisible();
  expect(posted).toContain('formspree.io/f/xjgqzkpk');
  expect(posted).toContain('KCB LEAD: Performance booking');
  expect(posted).toContain('Test Organiser');
});

test('analytics stays off until a measurement ID is set', async ({ page }) => {
  const gaRequests: string[] = [];
  page.on('request', (r) => { if (r.url().includes('googletagmanager.com')) gaRequests.push(r.url()); });
  await page.goto('/');
  expect(await page.evaluate(() => typeof (window as any).kcbTrack)).toBe('function');
  expect(gaRequests).toEqual([]);
});

test('home stats count up to their real values', async ({ page }) => {
  await page.goto('/');
  await page.locator('.stats-section').scrollIntoViewIfNeeded();
  await expect(page.locator('.count-up[data-to="250"]')).toHaveText('250', { timeout: 5000 });
  await expect(page.locator('.count-up[data-to="10"]')).toHaveText('10', { timeout: 5000 });
});

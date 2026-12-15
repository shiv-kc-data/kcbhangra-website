# Kansas City Bhangra website

Static site for [kcbhangra.com](https://kcbhangra.com). Plain HTML, CSS and vanilla JS with GSAP from cdnjs. Hosted on GitHub Pages from the `main` branch (custom domain in `CNAME`).

## Layout

- `*.html` at the root: the public pages (home, about, classes, workshops, performances, services, merch, contact, seniors, 404)
- `assets/site.css`: shared nav, footer, button and form styles. Page-specific styles live inline in each page.
- `assets/forms.js`: sends the waitlist and performance booking forms in the background and shows the success check
- `assets/analytics.js`: Google Analytics 4. Off until the measurement ID is pasted in.
- `DESIGN.md`: design and copy rules for the site
- `assets/images`, `assets/videos`: media served by the site
- `sitemap.xml`, `robots.txt`: search engine files. Update `sitemap.xml` when a page is added or removed.
- `_config.yml`: tells GitHub Pages which repo files to keep off the live site (docs, tests, design files, Instagram renders)

Forms post to Formspree. The auto-reply script in `automation/` runs in Google Apps Script, not on the site.

## Local preview

```sh
npm run serve        # http://localhost:4173
```

## Tests

Playwright end-to-end tests live in `tests/e2e`.

```sh
npm install
npx playwright install chromium webkit
npm test             # runs against a local server of this folder
npm run test:prod    # runs against the live site
```

## Updating a season

Session dates show up in a few places. When a new session opens, check:

1. The announcement bar on every page (both the `bar-long` and the phone `bar-short` copy)
2. The waitlist button wording: nav, mobile drawer and home hero
3. Session cards on `index.html` and `classes.html`, and the cost and location answers in the classes FAQ and its FAQ data block
4. The "Preferred session" dropdown and title of the classes enrollment form
5. The class auto-reply wording in `automation/autoreply.gs`
6. `seniors.html` if the seniors program runs again

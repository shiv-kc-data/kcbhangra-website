# KC Bhangra design rules

The working rules for kcbhangra.com. Read this before changing anything a visitor sees.
It is kept off the live site by `_config.yml` (`*.md` is excluded).

## What the site is for

Every page has one job: get a family or an adult onto the Spring 2027 waitlist, or get an
event organiser to send a booking request. Anything that doesn't help one of those two
jobs, or doesn't build trust on the way, doesn't go in.

## One main call to action

- The site-wide button is **Join the Spring 2027 Waitlist** (short form in the nav: **Join Waitlist**).
  It always goes to `classes.html#enroll`.
- "First class is always free" sits next to or under it. It is the reason to click, not a second button.
- When a new session opens, change the wording everywhere in one pass (see the README season checklist).
- Event organisers have their own path: **Book a Performance** on `performances.html#book`, and
  workshops on `workshops.html`. Don't send them to the class waitlist.

## Look

- Colours: near-black `#0f0e0c`, warm black `#1a1816`, amber `#f5a623`, cream `#faf6f0`.
  Amber is for the one thing on screen you want tapped. Don't spread it around.
- Type: Syne (display, 800 weight) and Plus Jakarta Sans (body). No Inter, Roboto, Arial or system fonts as the main face.
- No purple gradients, no stock "AI template" layouts, no ethnic-motif decoration standing in for real photos.
- Real photos and video of our students only. Every image has alt text and `width`/`height` attributes.

## Motion

Keep it to three things:

1. The staggered hero headline entrance on the home page.
2. The stat count-up on the home page.
3. The check mark when a form is sent.

Plus the existing gentle scroll reveals. No tilt cards, parallax, grain overlays, gooey or confetti
effects. Every animation must respect `prefers-reduced-motion` (the pages speed GSAP to instant
and pause background video when it is set).

## Readability

- Text over video sits on a dark gradient. If you change the hero video, check the subhead on a phone.
- The announcement bar must stay on one line at 360px wide. Use the `bar-short` copy for phones.
- Test every change at 360px and at desktop width before it ships.

## Copy

- Plain, warm, specific to Bhangra and to Kansas City. Short sentences.
- No em dashes. No buzzwords ("leverage", "ecosystem", "game-changing"), no "delve", "rich tapestry" or "navigate".
- No emoji checkmark lists, no hook plus three bullets plus a question.
- Prices: classes are $200 per student per 8-class session, first class free. Weddings, private
  lessons and performances are by inquiry, with no published price. The family discount (3 or more
  students) is "contact us", with no number.
- Testimonials stay anonymous until we have named, approved quotes.

## Forms

- Ask only for what we need to reply: a name, how to reach them (email or phone, either one),
  and the one detail that sorts the request (tier, or event type). Everything else is optional.
- Forms post to Formspree. `assets/forms.js` sends them in the background, shows the success check,
  and records a `generate_lead` event in Google Analytics. Without JavaScript they still post normally.
- Each form sends a hidden `subject`. The auto-reply script in `automation/` matches on it, so
  rename both together.

## Measurement

Google Analytics 4 loads from `assets/analytics.js`. It stays off until the measurement ID
(G-XXXXXXXXXX) is pasted into that file. It records page views, form leads (`generate_lead`) and
taps on WhatsApp, email, Messenger and Instagram links (`contact_click`).

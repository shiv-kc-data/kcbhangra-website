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

Keep it to two things:

1. The staggered hero headline entrance on the home page (the one entrance on load).
2. The check mark when a form is sent.

Stats show their final numbers in place (no count-up), and content shows in place on scroll
(no fade-and-rise reveals) on the home and classes pages. The venue line under the home hero
is static, not a ticker. No tilt cards, parallax, grain overlays, gooey or confetti
effects. Every animation must respect `prefers-reduced-motion` (the pages speed GSAP to instant
and pause background video when it is set).

## Readability

- Text over video sits on a dark gradient. If you change the hero video, check the subhead on a phone.
- The announcement bar must stay on one line at 360px wide. Use the `bar-short` copy for phones.
- Test every change at 360px and at desktop width before it ships.
- Readable text meets WCAG AA: 4.5:1, or 3:1 for text 24px and up. Grey text on dark uses `--muted` (cream at 0.65),
  never lower. Grey text on cream uses `rgba(15,14,12,0.7)`. Amber text on cream uses `#a35f00`.
- White text on brand buttons: WhatsApp green takes dark text; Instagram is `#C13584`, Messenger `#165FC7`.
- Anything that starts hidden for an animation must show if GSAP fails to load. Each page has a stub after the
  GSAP script tags that adds `html.no-anim`, and `site.css` forces those elements visible.
- Forms mark every optional field with `<span class="opt">(optional)</span>`. Email and phone say "(or phone)" and
  "(or email)" because one of the two is required.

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

# CLAUDE.md — KC Bhangra Website

## Frontend Design Work

Build, design, modify any UI, webpage, visual layout — invoke `frontend-design` skill before writing code or making design decisions.

---

## Design Guardrails

Apply all visual, written output:

**Avoid:**
- Generic AI aesthetics: Inter, Roboto, Arial, system fonts as primary typefaces
- Purple gradients on white backgrounds
- Predictable double-column layouts, cookie-cutter component patterns
- Corporate buzzword copy ("leverage scalable ecosystems", "game-changing outcomes")
- Em dash overuse as structure crutch
- Green checkmark emoji lists
- Formulaic hooks followed by 3–4 bullets followed by engagement question
- Filler words: "delve", "rich tapestry", "navigate"

**Goal:** Every design, copy choice specific to Bhangra culture — energy, color, movement, community. Not generic template dressed in ethnic motifs.

---

## Project Assets

- `DESIGN.md`: the working design and copy rules (one call to action, motion limits, pricing wording, forms). Read it before any visible change.
- `WEBSITE-SPEC.md`: the owner's spec for content, pricing and contact details
- `README.md`: layout, local preview, tests and the season update checklist
- `index.html` and the other root `*.html` files: the public pages
- `assets/site.css`: shared styles (nav, footer, buttons, forms, base). Edit here for anything appearing on multiple pages; page-specific rules stay in each file's inline `<style>`
- `assets/forms.js`: background form sending, the success state and the lead event
- `assets/analytics.js`: Google Analytics 4 loader (off until a measurement ID is added)
- `automation/`: the Formspree auto-reply script (runs in Google Apps Script, not on the site)

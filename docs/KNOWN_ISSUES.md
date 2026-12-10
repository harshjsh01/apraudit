# APR Audit — Known Issues & Technical Debt
**File:** `docs/KNOWN_ISSUES.md`  
**Status:** Active | **Repository:** [harshjsh01/apraudit](https://github.com/harshjsh01/apraudit)

This document tracks unresolved placeholders, UX limitations, and technical debt across the codebase so developers and AI agents can resolve them cleanly.

---

## 1. Pre-Launch Content Placeholders

- [ ] **Missing Legal Entity & Registration Details in Footer**
  - **Locations:** All 6 HTML pages inside `src/pages/`:
    - `index.html`, `platform.html`, `jurisdictions.html`, `services.html`, `requirements.html`, `contact.html`
  - **Current Text:** `[Legal entity name and registration details to be inserted here]`
  - **Action Required:** Obtain registered legal entity name / CIN / LLPIN / registration details from client and replace in all 6 HTML footers.

- [ ] **Client Confirmation of Operational Claims**
  - **Items:** Response target (`2 Working Days` / `"We aim to reply within two working days"`) and office details (`Mumbai, India` — no street address or phone number listed) in `index.html`, `contact.html`, and footers.

---

## 2. UX & Form Delivery Limitations

- [ ] **Dependence on Visitor's Local Mail Client (`mailto:`) — Copy Fallback Active**
  - **Locations:** `src/ui/forms.ts` (`showDraftStatus` in `#enquiry` on `contact.html` and `#req` on `requirements.html`)
  - **Details:** Submitting either form opens `mailto:contact@apraudit.in?...` and shows an in-page `.draft-status` panel with **Copy email draft** and **Open mail app again**. If a visitor closes their mail app before clicking Send, the submission is not delivered.
  - **Planned Resolution (Phase 2):** Replace `mailto:` trigger with a Vercel serverless API endpoint (`/api/submit-requirement`, `/api/submit-enquiry`) that delivers structured HTML summary tables with `[APR-REQ]` / `[APR-ENQ]` subject tags and Reference IDs directly to `contact@apraudit.in`.

- [x] **Native `alert()` Validation Popups**
  - **Status:** *(Resolved in `src/ui/forms.ts`: accessible inline `.error-msg` fields, `aria-invalid`, `aria-describedby`, and polite live announcer.)*

- [x] **Mobile Header Hides Section Navigation Links**
  - **Status:** *(Resolved in `src/ui/interactions.ts` + `src/styles/main.css`: single `<nav>` with `ResizeObserver` collapses cleanly into anchored `popover="auto"` menu button when links overflow.)*

- [x] **Windows Emoji Flag Rendering & Light-Mode Hero Contrast**
  - **Status:** *(Resolved: replaced emoji risk with bundled 4:3 SVG vector flags via `flag-icons` + `src/data/countryFlags.ts`; darkened Light-mode text tokens and added `--hero-halo` scrim + softer Light-mode Three.js globe palette.)*

---

## 3. Code & Maintenance Debt

- [ ] **Duplicated Header, Footer, and Jurisdiction Markup Across 6 HTML Files**
  - **Locations:** `index.html`, `platform.html`, `jurisdictions.html`, `services.html`, `requirements.html`, `contact.html` (plus `src/data/countryFlags.ts` for flags)
  - **Details:** Header navigation, `#theme-toggle`, footer markup, and jurisdiction lists exist across multiple HTML files. Any shared update must touch all 6 HTML files unless HTML partials/components are introduced.

- [x] **Inline `<script>` Logic Extraction**
  - **Status:** *(Resolved: application logic organized cleanly in strict TypeScript modules under `src/` bundled by Vite; only the tiny pre-paint `<meta name="color-scheme">` initializer stays inline in `<head>` to prevent Light/Dark FOUC.)*

- [x] **Canonical / `og:url` Alignment**
  - **Status:** *(Resolved across all 6 pages and `public/sitemap.xml`.)*

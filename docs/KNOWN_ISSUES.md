# APR Audit — Known Issues & Technical Debt
**File:** `docs/KNOWN_ISSUES.md`  
**Status:** Active | **Repository:** [harshjsh01/apraudit](https://github.com/harshjsh01/apraudit)

This document tracks unresolved placeholders, UX limitations, and technical debt across the codebase so developers and AI agents can resolve them cleanly.

---

## 1. Pre-Launch Content & Client Confirmation Items

- [x] **Office Street Address Added in Footer Across All 7 HTML Pages**
  - **Locations:** All 7 HTML pages inside `src/pages/`:
    - `index.html`, `platform.html`, `jurisdictions.html`, `services.html`, `requirements.html`, `firm-registration.html`, `contact.html`
  - **Resolved Text:** Replaced `[Legal entity name and registration details to be inserted here]` with `615-616, Signature Elite, J 7, Govind Marg, Jaipur` (and added matching `PostalAddress` JSON-LD in `index.html` and `contact.html`).

- [ ] **Client Confirmation of Operational Claims & Optional Legal Registration Number**
  - **Items:** Confirm operational response target (`2 Working Days` / `"We aim to reply within two working days"`), whether `Mumbai, India` under Contact should be reconciled with the Jaipur office address (`615-616, Signature Elite, J 7, Govind Marg, Jaipur`), and whether an incorporated entity CIN/LLPIN number should also appear in the footer.

---

## 2. UX & Form Delivery Limitations

- [x] **Automatic Server-Side Form Delivery (`api/submit-requirement.ts` & `api/submit-enquiry.ts`)**
  - **Locations:** `src/ui/forms.ts`, `api/_lib/intakeMailer.ts`, `api/submit-requirement.ts`, `api/submit-enquiry.ts`
  - **Status:** *(Implemented: Submissions post to Node.js Vercel Functions, generate Reference IDs, format labeled HTML triage emails with `[APR-REQ]` / `[APR-ENQ]` subject prefixes, and deliver via GoDaddy SMTP or Resend when `SMTP_PASS` / `RESEND_API_KEY` is configured on Vercel; falls back gracefully to Copy Email Draft / `mailto:` if credentials are not yet set.)*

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

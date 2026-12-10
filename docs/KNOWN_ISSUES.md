# APR Audit — Known Issues & Technical Debt
**File:** `docs/KNOWN_ISSUES.md`  
**Status:** Active | **Repository:** [harshjsh01/apraudit](https://github.com/harshjsh01/apraudit)

This document tracks unresolved placeholders, UX limitations, and technical debt across the codebase so developers and AI agents can resolve them cleanly.

---

## 1. Pre-Launch Content Placeholders

- [ ] **Missing Legal Entity & Registration Details in Footer**
  - **Locations:** `index.html` (line 394) and `requirements.html` (line 211)
  - **Current Text:** `[Legal entity name and registration details to be inserted here]`
  - **Action Required:** Obtain registered legal entity name / CIN / LLPIN / registration details from client and replace in both HTML files before production deployment.

---

## 2. UX & Form Delivery Limitations

- [ ] **Dependence on Visitor's Local Mail Client (`mailto:`)**
  - **Locations:** `index.html` (`#enquiry` submit handler) and `requirements.html` (`#req` submit handler)
  - **Details:** Submitting either form triggers `window.location.href = 'mailto:contact@apraudit.in?...'`. Visitors using browser-only webmail without a configured OS mail handler (or on locked-down corporate machines) may see no feedback or fail to send the email.
  - **Planned Resolution (Phase 2):** Add a backend API / serverless form endpoint with direct SMTP/API delivery and an in-page success/confirmation state, keeping `mailto:` only as a fallback link.

- [ ] **Native `alert()` Validation Popups**
  - **Locations:** `index.html` (line 417) and `requirements.html` (lines 245, 250, 255)
  - **Details:** Form validation errors currently use blocking browser `alert(...)` dialogs instead of accessible inline field error messages / ARIA live regions.

- [ ] **Mobile Header Hides Section Navigation Links**
  - **Location:** `style.css` (`@media(max-width:760px){nav a:not(.cta){display:none}}`)
  - **Details:** On viewports `<= 760px`, only the brand link and `Submit requirement` CTA remain visible (`About`, `Platform`, `Countries`, `Services`, `FAQ` are hidden). Acceptable for minimal Phase 1 MVP, but a lightweight mobile menu toggle could improve mobile navigation later.

---

## 3. Code & Maintenance Debt

- [ ] **Duplicated Header, Footer, and Jurisdiction Lists Across HTML Files**
  - **Locations:** `index.html` and `requirements.html`
  - **Details:** Navigation markup, footer markup, dynamic year script, and the 27-country list exist in multiple places (`#jurisdictions` chips, `<datalist id="countries">`, and `requirements.html` checkboxes). Any update must be applied to all occurrences until a shared template/build step is introduced.

- [ ] **Inline `<script>` and Inline `style="..."` Attributes**
  - **Locations:** `index.html` and `requirements.html`
  - **Details:** Inline scripts prevent enforcing a strict script-src CSP without `'unsafe-inline'` or hashes/nonces; a few layout tweaks also use inline `style="..."` attributes (e.g., `margin-top:34px`, `max-width:820px`).

- [ ] **`requirements.html` `og:url` Points to Root Instead of `/requirements.html`**
  - **Location:** `requirements.html` (line 16: `<meta property="og:url" content="https://apraudit.in/">`)
  - **Details:** `<link rel="canonical">` correctly uses `https://apraudit.in/requirements.html`, while `og:url` points to `https://apraudit.in/`. Consider aligning `og:url` to `https://apraudit.in/requirements.html` on the next content pass.

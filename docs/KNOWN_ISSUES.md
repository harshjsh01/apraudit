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

- [x] **Dependence on Visitor's Local Mail Client (`mailto:`) — Partially Mitigated**
  - **Locations:** `app.js` (`showDraftStatus` in `#enquiry` and `#req`)
  - **Details:** Submitting either form opens `mailto:contact@apraudit.in?...`, and now also displays an in-page `.draft-status` panel with a **Copy email draft** clipboard button and direct retry link so visitors without a configured desktop mail app can send easily via webmail.
  - **Planned Resolution (Phase 2):** Add a backend API / serverless form endpoint with direct server-side email delivery.

- [x] **Native `alert()` Validation Popups**
  - **Locations:** `app.js`, `index.html`, `requirements.html`
  - **Status:** *(Resolved: Replaced blocking `alert()` calls with accessible inline `.error-msg` fields, `aria-invalid`, `aria-describedby`, and a polite live announcer.)*

- [x] **Mobile Header Hides Section Navigation Links**
  - **Locations:** `style.css`, `app.js`, `index.html`, `requirements.html`
  - **Status:** *(Resolved: Replaced fixed-breakpoint link hiding with a single semantic `<nav>` that collapses cleanly into an anchored native `popover="auto"` menu button whenever links no longer fit inline.)*

---

## 3. Code & Maintenance Debt

- [ ] **Duplicated Header, Footer, and Jurisdiction Lists Across HTML Files**
  - **Locations:** `index.html` and `requirements.html`
  - **Details:** Navigation markup, footer markup, dynamic year script, and the 27-country list exist in multiple places (`#jurisdictions` chips, `<datalist id="countries">`, and `requirements.html` checkboxes). Any update must be applied to all occurrences until a shared template/build step is introduced.

- [x] **Inline `<script>` Blocks**
  - **Locations:** `app.js`, `index.html`, `requirements.html`
  - **Status:** *(Resolved: Extracted all JavaScript into external deferred `app.js` to support strict CSP headers; remaining inline `style="..."` layout tweaks are minimal.)*

- [x] **`requirements.html` `og:url` Points to Root Instead of `/requirements.html`**
  - **Location:** `requirements.html` (`<meta property="og:url" content="https://apraudit.in/requirements.html" />`)
  - **Status:** *(Resolved: Aligned `og:url` with `<link rel="canonical">` at `https://apraudit.in/requirements.html`).*

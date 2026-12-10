# APR Audit — Product Requirements Document (PRD)
**File:** `docs/PRD.md`  
**Status:** Active | **Version:** 1.0.0  
**Repository:** [harshjsh01/apraudit](https://github.com/harshjsh01/apraudit)

---

## 1. Purpose & Scope
This PRD defines the functional, content, UX, and compliance requirements for the **APR Audit** web platform (`apraudit.in`):
- **Phase 1 (Implemented):** Static marketing website and structured email-backed requirement intake for corporates and partner audit firms.
- **Phase 2 (Planned):** Server-side form submission, lead tracking, and automated confirmations without requiring a local desktop email client.

---

## 2. Functional Requirements

### FR-1: Brand & Platform Explanation (`index.html`)
- Present the **APR.Audit** brand identity and **A-P-R-Audit** service pillars (`Advising`, `Processing accounts`, `Reporting`, `Audit matching`).
- Clearly communicate the 4-step workflow and the separation of responsibilities: APR Audit processes audits on behalf of international firms; the participating firm issues the audit opinion.

### FR-2: Jurisdiction & Service Discovery (`index.html`)
- Display all 27 core overseas investment jurisdictions plus `"and other jurisdictions"`.
- Display all 7 service offerings with direct links to `requirements.html`.

### FR-3: Regulatory FAQ (`index.html#faq`)
- Provide collapsible native `<details>`/`<summary>` answers covering:
  1. What the APR is (FEMA Overseas Investment Regulations, 2022).
  2. Filing deadlines (31 December rules).
  3. Audited accounts applicability.
  4. APR Audit's platform status (not a CA/audit firm).
  5. How audit firms can register interest.

### FR-4: General Enquiry Form (`index.html#contact`)
- **Fields:** `name` (required), `org`, `role` (`Corporate or investor` | `Audit or advisory firm` | `Other`), `country` (with `<datalist>` suggestions for all 27 countries), `email` (required, regex validated), `msg`.
- **Action:** Validate required fields client-side and launch `mailto:contact@apraudit.in?subject=Enquiry%20from%20apraudit.in&body=...`.
- **Safety Notice:** Instruct users not to include confidential financial information in the initial message.

### FR-5: Structured Requirement Intake (`requirements.html`)
- **Multi-select Services (`name="svc"`, min 1 required):** `APR audit and reporting`, `Tax filing`, `Valuation`, `Local VAT filing`, `Secretarial services`, `Directorship services`, `Advisory`, `Other`.
- **Multi-select Jurisdictions (`name="jur"`, min 1 required):** All 27 featured countries plus `Other`.
- **Entity & Engagement Fields:** `entity` (Foreign entity name(s)), `fye` (Financial year end), `due` (Deadline/target date), `n` (Number of foreign entities, `inputmode="numeric"`), `detail` (Detailed requirement textarea).
- **Contact & Consent Fields:** `company` (required), `cname` (required), `desig`, `phone`, `email` (required, regex validated), `#consent` checkbox (required).
- **Action:** Validate company, contact name, valid email, >= 1 service, >= 1 jurisdiction, and checked consent before opening a formatted `mailto:contact@apraudit.in` draft.

---

## 3. Non-Functional Requirements
- **NFR-1 Performance:** Zero external JavaScript/CSS/font network requests; instant page loads on desktop and mobile.
- **NFR-2 Responsiveness:** Clean layout across desktop (`>= 900px`), tablet (`760px–900px`), and mobile (`<= 620px`) with zero horizontal overflow.
- **NFR-3 Accessibility:** Semantic landmarks (`<header>`, `<nav aria-label="Main">`, `<main>`, `<footer>`), explicit `<label for="...">` bindings, `<fieldset>`/`<legend>` grouping, and visible `:focus` outlines (`2px solid var(--gold)`).
- **NFR-4 SEO & Metadata:** Canonical tags, OpenGraph tags, `<meta name="description">`, `robots.txt`, `sitemap.xml`, and SVG favicon.
- **NFR-5 Confidentiality & Legal Hygiene:** Proprietary license (`LICENSE`), explicit disclaimer/privacy section (`#legal`), and zero collection of financial statements on initial forms.

---

## 4. Planned Phase 2 Requirements (Not Yet Implemented)
- **FR-6 Server-Side Form Handler:** POST endpoint (or serverless function) so users on mobile or webmail without a default `mailto:` handler can submit enquiries directly in-browser with instant confirmation UI.
- **FR-7 Legal Entity Completion:** Replace `[Legal entity name and registration details to be inserted here]` in both HTML footers.
- **FR-8 Custom Confirmation / Error Banners:** Replace browser `alert()` calls with accessible inline validation messages.

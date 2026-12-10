# APR Audit — Actionable To-Do List
**File:** `docs/todo.md`  
**Status:** Active | **Repository:** [harshjsh01/apraudit](https://github.com/harshjsh01/apraudit)

---

## Remaining Pre-Launch Content Items
- [ ] Obtain legal entity name and registration details from the client and replace `[Legal entity name and registration details to be inserted here]` across all 6 HTML files (`index.html`, `platform.html`, `jurisdictions.html`, `services.html`, `requirements.html`, `contact.html`).
- [ ] Confirm `2 Working Days` target response SLA copy and whether street address/phone details should remain omitted.

## Completed Infrastructure & UI Milestones
- [x] Provisioned Vercel Vite deployment (`https://apraudit.in/` + `www.apraudit.in`) with valid SSL and custom domains verified.
- [x] Configured GoDaddy DNS (`@` `A`, `www` `CNAME`, `MX`, `SPF`) with `contact@apraudit.in` active on GoDaddy Professional Email.
- [x] Built 6-page Vite + TypeScript + Three.js MPA (`index.html`, `platform.html`, `jurisdictions.html`, `services.html`, `requirements.html`, `contact.html`) with responsive popover nav and inline accessible validation (`src/ui/forms.ts`).
- [x] Implemented full-viewport auto-rotating 20,312-dot 3D Earth (`#apr-bg-globe`), Light/Dark theme + Sun/Moon toggle, and 27 bundled SVG country flags (`flag-icons`).

## Next Engineering Upgrades (Phase 2 — Automated Intake)
- [ ] Add Vercel serverless email delivery (`/api/submit-requirement`, `/api/submit-enquiry`) so form submissions go directly to `contact@apraudit.in` without needing the visitor's mail client.
- [ ] Generate Reference IDs (`APR-YYYY-XXXX`), clean HTML triage tables, and `[APR-REQ]` / `[APR-ENQ]` + region/service subject labels.
- [ ] Set up automatic GoDaddy Webmail filter rules on `contact@apraudit.in` so incoming requirements and enquiries auto-sort into team folders.

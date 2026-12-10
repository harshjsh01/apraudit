# APR Audit — Actionable To-Do List
**File:** `docs/todo.md`  
**Status:** Active | **Repository:** [harshjsh01/apraudit](https://github.com/harshjsh01/apraudit)

---

## Remaining Action Items
- [ ] Obtain legal entity name and registration details from the client and replace `[Legal entity name and registration details to be inserted here]` across all 7 HTML files in `src/pages/`.
- [ ] Confirm `2 Working Days` target response SLA copy and whether street address/phone details should remain omitted.
- [ ] Add GoDaddy Webmail inbox rules filtering `[APR-FIRM]` → **`Firm Registrations`**, `[Multi-Service]` → **`Multi-Service`**, then `[Auditing]`, `[Accounting]`, `[Secretarial]`, `[Advisory]`, and `[Others]` into matching team folders.

## Completed Infrastructure & Engineering Milestones
- [x] Configured live mail delivery on Vercel (`contact@apraudit.in`) alongside Runtime Cache IP/email rate limiting (`HTTP 429`), origin validation, and `[Multi-Service]` triage tagging.
- [x] Provisioned Vercel Vite deployment (`https://apraudit.in/` + `www.apraudit.in`) with valid SSL and custom domains verified.
- [x] Configured GoDaddy DNS (`@` `A`, `www` `CNAME`, `MX`, `SPF`) with `contact@apraudit.in` active on GoDaddy Professional Email.
- [x] Organized all 7 HTML entrypoints under `src/pages/` (`index.html`, `platform.html`, `jurisdictions.html`, `services.html`, `requirements.html`, `firm-registration.html`, `contact.html`) with responsive popover nav and accessible validation (`src/ui/forms.ts`).
- [x] Implemented `POST /api/register-firm` (`multipart/form-data`, `<= 4 MB` profile attachment + optional shareable link, `[APR-FIRM]` tag, mandatory company website/country/contact/services).
- [x] Implemented full-viewport auto-rotating 20,312-dot 3D Earth (`#apr-bg-globe`), Light/Dark theme + Sun/Moon toggle, and 27 bundled SVG country flags (`flag-icons`).
- [x] Implemented Node.js Vercel Functions (`/api/submit-requirement` & `/api/submit-enquiry`) generating Reference IDs, labeled HTML triage tables, `[APR-REQ]`/`[APR-ENQ]` subjects, `Reply-To`, honeypot spam protection, and Vercel Custom Metrics (`@vercel/functions`).

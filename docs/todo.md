# APR Audit — Actionable To-Do List
**File:** `docs/todo.md`  
**Status:** Active | **Repository:** [harshjsh01/apraudit](https://github.com/harshjsh01/apraudit)

---

## Remaining Action Items
- [ ] Obtain legal entity name and registration details from the client and replace `[Legal entity name and registration details to be inserted here]` across all 6 HTML files in `src/pages/`.
- [ ] Confirm `2 Working Days` target response SLA copy and whether street address/phone details should remain omitted.
- [ ] Add `SMTP_PASS` (GoDaddy email password / App Password for `contact@apraudit.in`, or `RESEND_API_KEY`) in **Vercel → Settings → Environment Variables** (`Production` + `Preview`) so `/api/submit-requirement` and `/api/submit-enquiry` deliver live emails automatically.
- [ ] Add GoDaddy Webmail inbox rules filtering `[Auditing]`, `[Accounting]`, `[Secretarial]`, `[Advisory]`, and `[Others]` into matching team folders.

## Completed Infrastructure & Engineering Milestones
- [x] Provisioned Vercel Vite deployment (`https://apraudit.in/` + `www.apraudit.in`) with valid SSL and custom domains verified.
- [x] Configured GoDaddy DNS (`@` `A`, `www` `CNAME`, `MX`, `SPF`) with `contact@apraudit.in` active on GoDaddy Professional Email.
- [x] Organized all 6 HTML entrypoints under `src/pages/` (`index.html`, `platform.html`, `jurisdictions.html`, `services.html`, `requirements.html`, `contact.html`) with responsive popover nav and accessible validation (`src/ui/forms.ts`).
- [x] Implemented full-viewport auto-rotating 20,312-dot 3D Earth (`#apr-bg-globe`), Light/Dark theme + Sun/Moon toggle, and 27 bundled SVG country flags (`flag-icons`).
- [x] Implemented Node.js Vercel Functions (`/api/submit-requirement` & `/api/submit-enquiry`) generating Reference IDs, labeled HTML triage tables, `[APR-REQ]`/`[APR-ENQ]` subjects, `Reply-To`, honeypot spam protection, and Vercel Custom Metrics (`@vercel/functions`).

# APR Audit — Implementation Tasks & Milestones
**File:** `docs/tasks.md`  
**Status:** Active | **Version:** 1.1.0  
**Repository:** [harshjsh01/apraudit](https://github.com/harshjsh01/apraudit)

---

## Phase 1: Static Website, Local Verification & Repository Setup (Completed)
- [x] **TASK-101:** Build responsive landing content covering Hero, A-P-R-Audit meaning, Platform workflow, 27+ Jurisdictions, 7 Services, FAQ accordion, General Enquiry form, and Disclaimer/Privacy.
- [x] **TASK-102:** Build dedicated Requirement Intake page (`requirements.html`) with multi-select services, multi-select jurisdictions, entity fields, contact fields, and consent enforcement.
- [x] **TASK-103:** Implement shared design system, SVG brand favicon (`favicon.svg`), and SEO files (`robots.txt`, `sitemap.xml`).
- [x] **TASK-104:** Verify local HTTP serving (`http://localhost:8080/`) cleanly with 0 console errors and responsive layout.
- [x] **TASK-105:** Add project `README.md` and proprietary `LICENSE` (All Rights Reserved).
- [x] **TASK-106:** Initialize SHA-256 Git repository and push `main` to private GitHub repo (`harshjsh01/apraudit`).

---

## Phase 1.5: Vite + TypeScript + 3D Globe, Domain & Production Launch (In Progress)
- [x] **TASK-151:** Create AI-first documentation suite (`AGENTS.md` and `docs/`).
- [x] **TASK-152:** Configure `.editorconfig`, `.gitattributes`, and `.prettierrc` (2-space, UTF-8, LF).
- [x] **TASK-153:** Align SEO metadata (`sitemap.xml`, `og:url`, canonical URLs) and `vercel.json` headers.
- [x] **TASK-154:** Provision Vercel project (`apraudit` on team `Y dix`) and deploy `main` to `https://apraudit.in/` + `www.apraudit.in`.
- [x] **TASK-155:** Upgrade to **Vite + TypeScript + Three.js** across 6 dedicated pages (`index.html`, `platform.html`, `jurisdictions.html`, `services.html`, `requirements.html`, `contact.html`), bundle builder, jurisdiction explorer, cross-document view transitions, accessible inline validation, and Copy Email Draft fallback.
- [x] **TASK-156:** Configure GoDaddy DNS (`@` `A`, `www` `CNAME`, `MX`, `SPF`), verify SSL/custom domains on Vercel (`misconfigured: false`), and switch Vercel project to Vite (`dist/`).
- [x] **TASK-157:** Render full-viewport auto-rotating 20,312-dot Natural Earth Three.js Earth backdrop (`#apr-bg-globe`) with system Light/Dark detection, Sun/Moon `#theme-toggle`, Light-mode `--hero-halo` contrast improvements, and reduced-motion gentle rotation.
- [x] **TASK-158:** Bundle 27 official 4:3 SVG country flags (`flag-icons` + `src/data/countryFlags.ts`) on `jurisdictions.html` pills and `requirements.html` jurisdiction checkboxes, and sync documentation (`README.md`, `AGENTS.md`, `docs/*`).
- [x] **TASK-159:** Remove footer legal-entity placeholder across all 7 HTML pages, place `615-616, Signature Elite, J 7, Govind Marg, Jaipur` alongside `Mumbai, India` under Contact (`<footer>` & `contact.html`), and implement Technical/Search Engine SEO (`og-image.png`, Open Graph + Twitter Cards, `Organization`/`WebSite`/`BreadcrumbList`/`FAQPage`/`OfferCatalog`/`ContactPage` JSON-LD, light/dark `theme-color`, and enriched `sitemap.xml`).

---

## Phase 2: Automated Form Delivery & Team Inbox Workflow (In Progress)
- [x] **TASK-201:** Upgrade `#req` (`src/pages/requirements.html`) and `#enquiry` (`src/pages/contact.html`) to post directly to Node.js Vercel Functions (`/api/submit-requirement`, `/api/submit-enquiry`) with instant confirmation + Reference ID (`APR-YYYY-RXXXXX` / `APR-YYYY-EXXXXX`) and `mailto:` fallback.
- [x] **TASK-202:** Replace blocking `alert()` validation with accessible inline `.error-msg` feedback (`src/ui/forms.ts`).
- [x] **TASK-203:** Extract application JS into typed ES modules compiled by Vite (`src/`).
- [x] **TASK-204:** Add structured `[APR-REQ]` / `[APR-ENQ]` subject tags, HTML triage tables, custom `X-APR-*` headers, `Reply-To`, honeypot spam trap, and Vercel Custom Metrics (`@vercel/functions`).
- [x] **TASK-205:** Document new serverless routes in `docs/API_SPEC.md` and update `docs/SYSTEM_ARCHITECTURE.md` and `docs/SECURITY.md`.
- [x] **TASK-206:** Add `SMTP_PASS` on Vercel, Runtime Cache IP/email rate limiting (`HTTP 429`), Origin check, fast-bot guard, calendar date pickers, positive-integer bounds, and `[Multi-Service]` inbox segmentation.
- [x] **TASK-207:** Add `src/pages/firm-registration.html` & `POST /api/register-firm` (`multipart/form-data`, `<= 4 MB` profile deck attachment, `[APR-FIRM]` folder tag, shareable link option, and partner callouts on Overview/Platform/Requirements).
- [ ] **TASK-208:** Configure GoDaddy Webmail filter rules (`[APR-FIRM]` → `Firm Registrations`, `[Multi-Service]` → `Multi-Service`, plus `[Auditing]`, `[Accounting]`, `[Secretarial]`, `[Advisory]`, `[Others]`).

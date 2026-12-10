# APR Audit — Implementation Tasks & Milestones
**File:** `docs/tasks.md`  
**Status:** Active | **Version:** 1.0.0  
**Repository:** [harshjsh01/apraudit](https://github.com/harshjsh01/apraudit)

---

## Phase 1: Static Website, Local Verification & Repository Setup (Completed)
- [x] **TASK-101:** Build responsive main landing page (`index.html`) covering Hero, A-P-R-Audit meaning, Platform workflow, 27+ Jurisdictions, 7 Services, 5-item FAQ accordion, General Enquiry form, and Disclaimer/Privacy.
- [x] **TASK-102:** Build dedicated Requirement Intake page (`requirements.html`) with multi-select services, multi-select jurisdictions, entity fields, contact fields, and consent enforcement.
- [x] **TASK-103:** Implement shared design system (`style.css`), SVG brand favicon (`favicon.svg`), and SEO files (`robots.txt`, `sitemap.xml`).
- [x] **TASK-104:** Verify local static serving (`http://localhost:8080/`) and browser rendering across both `index.html` and `requirements.html` (HTTP 200, 0 console errors, responsive layout).
- [x] **TASK-105:** Add project `README.md` and proprietary `LICENSE` (All Rights Reserved).
- [x] **TASK-106:** Initialize SHA-256 Git repository and push `main` to private GitHub repo (`harshjsh01/apraudit`).

---

## Phase 1.5: Documentation & Pre-Launch Readiness (In Progress)
- [x] **TASK-151:** Create AI-first documentation suite (`AGENTS.md` and `docs/` modeled after `Harshjsh02/Sabha-`).
- [x] **TASK-152:** Add `.editorconfig`, `.gitattributes`, and `.prettierrc`, and format `index.html`, `requirements.html`, `style.css`, and `favicon.svg` to clean multi-line 2-space standards.
- [x] **TASK-153:** Align `og:url` in `requirements.html` to `https://apraudit.in/requirements.html`, add `vercel.json` security headers, and document Vercel + GoDaddy DNS/Email setup in `docs/DEPLOYMENT.md`.
- [x] **TASK-154:** Create Vercel project (`apraudit` on team `Y dix`), deploy `main` to `https://apraudit.vercel.app`, and attach `apraudit.in` + `www.apraudit.in`.
- [x] **TASK-155:** Modernize UI/UX with **Vite + TypeScript + Three.js** across 6 dedicated pages (`index.html`, `platform.html`, `jurisdictions.html`, `services.html`, `requirements.html`, `contact.html`), interactive 3D WebGL globe, service bundle builder, jurisdiction explorer, cross-document view transitions, accessible inline validation, and Copy Email Draft fallback.
- [x] **TASK-156:** Configure GoDaddy DNS (`@` `A`, `www` `CNAME`, `MX`, `SPF`), verify `apraudit.in` + `www.apraudit.in` SSL on Vercel, and configure Vercel project for Vite (`dist/`).
- [x] **TASK-157:** Replace framed hero globe with full-website rotating Three.js **20,312-dot Natural Earth** continent-silhouette Earth background (`#apr-bg-globe`), add automatic system Light/Dark mode plus header Sun/Moon `#theme-toggle`, and verify responsiveness across 360px, 768px, and 1280px viewports.
- [ ] **TASK-158:** Replace footer legal entity placeholder across all 6 HTML pages with client-provided registration details and test `contact@apraudit.in` inbox delivery end-to-end.

---

## Phase 2: Backend Intake & Platform Portal (Planned)
- [ ] **TASK-201:** Replace `mailto:` submissions with a server-side intake endpoint and automated confirmation emails.
- [ ] **TASK-202:** Replace blocking `alert()` validation with accessible inline form feedback.
- [ ] **TASK-203:** Externalize inline JS to support strict Content Security Policy (CSP) headers.
- [ ] **TASK-204:** Document API routes and database schema in `docs/API_SPEC.md` and `docs/DATABASE.md` once backend design is finalized.

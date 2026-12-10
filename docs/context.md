# APR Audit — Development Context
**File:** `docs/context.md`  
**Status:** Active | **Phase:** Phase 1 — Static Marketing & Intake Website  
**Repository:** [harshjsh01/apraudit](https://github.com/harshjsh01/apraudit) (Private)

---

## 1. Project Overview
- **Name:** APR Audit (`APR.Audit`)
- **Domain:** `https://apraudit.in/`
- **Primary Contact:** `contact@apraudit.in` | Mumbai, India
- **Tagline:** *Audited foreign financials, matched to the right audit firm.*
- **Meaning of "APR Audit":**
  - **A** — Advising (guidance on overseas investment reporting, timelines, and audit information needs)
  - **P** — Processing accounts (getting foreign entity accounts audit-ready and consistent with the APR)
  - **R** — Reporting (supporting Annual Performance Report preparation for submission via the Authorised Dealer bank)
  - **Audit** — Audit matching (connecting corporates to international audit and advisory firms and processing the audit on those firms' behalf)
- **Regulatory Domain:**
  - Under India's **Foreign Exchange Management (Overseas Investment) Regulations, 2022**, a person resident in India with an overseas direct investment (ODI) must file an **Annual Performance Report (APR)** for each foreign entity through its Authorised Dealer (AD) bank, typically based on audited financial statements of the foreign entity.
- **Current Technology Stack:**
  - **Build & Tooling:** Vite 6 + strict TypeScript (`tsc --noEmit && vite build`), Multi-Page App (6 entrypoints)
  - **3D Visualization:** Three.js WebGL interactive 3D globe (`src/three/globeScene.ts`, code-split and lazy-loaded only on `index.html`)
  - **Markup:** Semantic HTML5 (`index.html`, `platform.html`, `jurisdictions.html`, `services.html`, `requirements.html`, `contact.html`)
  - **Styling:** Vanilla CSS3 (`src/styles/main.css`) with CSS custom properties, `@view-transition`, scroll-driven animations, 3D card tilt, and native `<details>`/`<summary>` accordions
  - **Assets & SEO:** `public/favicon.svg`, `public/robots.txt`, `public/sitemap.xml`, OpenGraph & canonical meta tags
  - **Hosting:** Vercel (`framework: "vite"`, `outputDirectory: "dist"`) serving `https://apraudit.in/` with GoDaddy DNS + GoDaddy Professional Email (`contact@apraudit.in`)

---

## 2. Current Development Phase & Status

### Phase 1: Static Website & Requirement Intake (Active)
- **Branch:** `main` (Git repository initialized with `--object-format=sha256` to match GitHub remote)
- **Local Verification:** Verified locally at `http://localhost:8080/` (`index.html` and `requirements.html`) with HTTP 200 responses, zero console errors, zero failed assets, and clean responsive layout.
- **Completed Deliverables:**
  - Core landing page (`index.html`) covering About, Platform workflow, 27+ Jurisdictions, 7 Services, 5 FAQs, General Enquiry form, and Legal Disclaimer/Privacy.
  - Detailed intake page (`requirements.html`) with multi-select Services, multi-select Jurisdictions, entity metadata, contact details, and consent checkbox.
  - Proprietary `LICENSE` (All Rights Reserved) and project `README.md`.
  - AI-first documentation suite (`AGENTS.md` + `docs/`).
- **Open Pre-Launch Items:**
  - Replace `[Legal entity name and registration details to be inserted here]` in both `index.html` and `requirements.html`.
  - Configure production hosting/DNS for `https://apraudit.in/` and verify `contact@apraudit.in` inbox routing.

---

## 3. Strategic Positioning & Constraints
- **Two-Sided Platform:** Serves both **Indian corporates/LLPs/resident investors** seeking compliant foreign audits and **international audit/advisory firms** seeking intake and audit processing support.
- **Non-CA-Firm Boundary:** APR Audit is explicitly **not** a CA or statutory audit firm. Audit opinions and reports are issued solely by the independent participating international firm in the relevant foreign jurisdiction.
- **No Backend Yet:** Forms open the visitor's local email client (`mailto:contact@apraudit.in`). There is currently no server, database, authentication, or file upload handling.

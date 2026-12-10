# APR Audit — Development Context
**File:** `docs/context.md`  
**Status:** Active | **Phase:** Phase 1 — Live Multi-Page Platform & Requirement Intake  
**Repository:** [harshjsh01/apraudit](https://github.com/harshjsh01/apraudit) (Private)

---

## 1. Project Overview
- **Name:** APR Audit (`APR.Audit`)
- **Domain:** `https://apraudit.in/` (Live with `www.apraudit.in` redirecting to apex)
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
  - **3D Visualization:** Three.js (`^0.172.0`) full-viewport rotating 3D Earth (`src/three/globeScene.ts`) rendered behind all 6 pages (`#apr-bg-globe`) using Natural Earth 110m dot-matrix land and coastline points (`src/data/earthDots.ts`: 15,896 land + 4,416 coast dots), Fresnel atmosphere shader, gold/cyan network arcs, scroll parallax, Light/Dark theme reactivity, and footer Pause/Play control (`#globe-toggle`)
  - **Markup:** Semantic HTML5 (`index.html`, `platform.html`, `jurisdictions.html`, `services.html`, `requirements.html`, `contact.html`)
  - **Styling:** `src/styles/main.css` with automatic system Light/Dark color schemes, Sun/Moon header `#theme-toggle`, radial reading halos (`--hero-halo`), `@view-transition`, scroll-driven animations, 3D card tilt, responsive popover navigation, and native `<details>`/`<summary>` accordions
  - **Vector Flags:** Bundled 4:3 SVG country flags (`flag-icons` + `src/data/countryFlags.ts`) for all 27 featured jurisdictions
  - **Assets & SEO:** `public/favicon.svg`, `public/robots.txt`, `public/sitemap.xml`, OpenGraph & canonical meta tags
  - **Hosting & Mail:** Vercel (`framework: "vite"`, `outputDirectory: "dist"`) serving `https://apraudit.in/` with GoDaddy DNS (`NS67`/`NS68.DOMAINCONTROL.COM`) + GoDaddy Professional Email (`contact@apraudit.in`)

---

## 2. Current Development Phase & Status

### Phase 1: Live Website & Client-Side Intake (Deployed)
- **Branch:** `main` (Git repository initialized with `--object-format=sha256` to match GitHub remote)
- **Local & Live Verification:** Verified across all 6 pages (`http://localhost:8080/` and live Vercel production at `https://apraudit.in/`) in Dark mode, Light mode, and responsive viewports with HTTP 200 responses, zero console errors, and zero horizontal overflow.
- **Completed Deliverables:**
  - 6-page Vite + TypeScript + Three.js MPA (`index.html`, `platform.html`, `jurisdictions.html`, `services.html`, `requirements.html`, `contact.html`).
  - Full-viewport auto-rotating 20,312-dot 3D Earth backdrop with Light/Dark theme synchronization and Sun/Moon toggle (`#theme-toggle`).
  - Official 4:3 vector flags on all 27 jurisdictions in `jurisdictions.html` and `requirements.html`.
  - Accessible inline validation, URL query prefill, and **Copy email draft** fallback (`src/ui/forms.ts`).
  - Proprietary `LICENSE` (All Rights Reserved), `README.md`, and AI-first documentation (`AGENTS.md` + `docs/`).
- **Open Pre-Launch Items:**
  - Replace `[Legal entity name and registration details to be inserted here]` in all 6 HTML footers once client entity registration details are finalized.
  - Upgrade forms from `mailto:` to a Phase 2 Vercel serverless email delivery endpoint with automatic `[APR-REQ]` / `[APR-ENQ]` subject tagging and Reference IDs for `contact@apraudit.in` inbox organization.

---

## 3. Strategic Positioning & Constraints
- **Two-Sided Platform:** Serves both **Indian corporates/LLPs/resident investors** seeking compliant foreign audits and **international audit/advisory firms** seeking intake and audit processing support.
- **Non-CA-Firm Boundary:** APR Audit is explicitly **not** a CA or statutory audit firm. Audit opinions and reports are issued solely by the independent participating international firm in the relevant foreign jurisdiction.
- **No Backend Yet:** Forms currently validate client-side and open `mailto:contact@apraudit.in` with a **Copy email draft** fallback; there is no database, server mail API, authentication, or file upload handling yet.

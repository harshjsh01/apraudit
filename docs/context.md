# APR Audit — Development Context
**File:** `docs/context.md`  
**Status:** Active | **Phase:** Phase 2 — Automated Form Delivery & Multi-Page Platform  
**Repository:** [harshjsh01/apraudit](https://github.com/harshjsh01/apraudit) (Private)

---

## 1. Project Overview
- **Name:** APR Audit (`APR.Audit`)
- **Domain:** `https://apraudit.in/` (Live with `www.apraudit.in` redirecting to apex)
- **Primary Contact:** `contact@apraudit.in` | `615-616, Signature Elite, J 7, Govind Marg, Jaipur` (Contact box also references Mumbai, India)
- **Tagline:** *Audited foreign financials, matched to the right audit firm.*
- **Meaning of "APR Audit":**
  - **A** — Advising (guidance on overseas investment reporting, timelines, and audit information needs)
  - **P** — Processing accounts (getting foreign entity accounts audit-ready and consistent with the APR)
  - **R** — Reporting (supporting Annual Performance Report preparation for submission via the Authorised Dealer bank)
  - **Audit** — Audit matching (connecting corporates to international audit and advisory firms and processing the audit on those firms' behalf)
- **Regulatory Domain:**
  - Under India's **Foreign Exchange Management (Overseas Investment) Regulations, 2022**, a person resident in India with an overseas direct investment (ODI) must file an **Annual Performance Report (APR)** for each foreign entity through its Authorised Dealer (AD) bank, typically based on audited financial statements of the foreign entity.
- **Current Technology Stack:**
  - **Build & Tooling:** Vite 6 + strict TypeScript (`tsc --noEmit && vite build`), Multi-Page App (7 entrypoints)
  - **3D Visualization:** Three.js (`^0.172.0`) full-viewport rotating 3D Earth (`src/three/globeScene.ts`) rendered behind all 7 pages (`#apr-bg-globe`) using Natural Earth 110m dot-matrix land and coastline points (`src/data/earthDots.ts`: 15,896 land + 4,416 coast dots), Fresnel atmosphere shader, gold/cyan network arcs, scroll parallax, Light/Dark theme reactivity, and footer Pause/Play control (`#globe-toggle`)
  - **Markup:** Semantic HTML5 (`index.html`, `platform.html`, `jurisdictions.html`, `services.html`, `requirements.html`, `firm-registration.html`, `contact.html`)
  - **Styling:** `src/styles/main.css` with automatic system Light/Dark color schemes, Sun/Moon header `#theme-toggle`, radial reading halos (`--hero-halo`), `@view-transition`, scroll-driven animations, 3D card tilt, responsive popover navigation, and native `<details>`/`<summary>` accordions
  - **Vector Flags:** Bundled 4:3 SVG country flags (`flag-icons` + `src/data/countryFlags.ts`) for all 27 featured jurisdictions
  - **Backend Functions & Mail:** Node.js Vercel Functions (`api/submit-requirement.ts`, `api/submit-enquiry.ts`, `api/register-firm.ts`, `api/_lib/intakeMailer.ts`) with GoDaddy SMTP (`nodemailer`) / Resend support, `<= 4 MB` profile attachment upload, Runtime Cache IP/email rate limiting, `[APR-FIRM]` / `[Multi-Service]` / 5-category subject tagging, Reference IDs, and `@vercel/functions` Custom Metrics
  - **Hosting & Mail:** Vercel (`framework: "vite"`, `outputDirectory: "dist"`) serving `https://apraudit.in/` with GoDaddy DNS (`NS67`/`NS68.DOMAINCONTROL.COM`) + GoDaddy Professional Email (`contact@apraudit.in`)

---

## 2. Current Development Phase & Status

### Phase 2: Automated Intake, Firm Empanelment & Team Triage (Live)
- **Branch:** `main` (Git repository initialized with `--object-format=sha256` to match GitHub remote)
- **Completed Deliverables:**
  - 7-page Vite + TypeScript + Three.js MPA (`src/pages/*`).
  - Full-viewport auto-rotating 20,312-dot 3D Earth backdrop with Light/Dark theme synchronization and Sun/Moon toggle (`#theme-toggle`).
  - Official 4:3 vector flags on all 27 jurisdictions in `jurisdictions.html` and `requirements.html`.
  - Dedicated partner onboarding flow (`firm-registration.html` + `POST /api/register-firm`) supporting `<= 4 MB` profile deck attachments or shareable links, mandatory firm website & country, and `[APR-FIRM]` email segmentation.
  - Automated Vercel Functions (`/api/submit-requirement`, `/api/submit-enquiry`, `/api/register-firm`) with live GoDaddy SMTP delivery (`SMTP_PASS`), Runtime Cache rate limiting, Reference IDs, and **Copy email draft** fallback (`src/ui/forms.ts`).
  - Complete technical SEO across all 7 pages: `615-616, Signature Elite, J 7, Govind Marg, Jaipur` footer address, branded `1200×630` `public/og-image.png`, Open Graph + Twitter Cards, `Organization` / `WebSite` / `BreadcrumbList` / `FAQPage` / `OfferCatalog` / `ContactPage` JSON-LD schemas, and prioritized `public/sitemap.xml`.
  - Proprietary `LICENSE` (All Rights Reserved), `README.md`, and AI-first documentation (`AGENTS.md` + `docs/*` including `docs/API_SPEC.md`).
- **Remaining Action Items:**
  - Submit `https://apraudit.in/sitemap.xml` to Google Search Console and Bing Webmaster Tools.
  - Set up `[APR-FIRM]`, `[Multi-Service]`, `[Auditing]`, `[Accounting]`, `[Secretarial]`, `[Advisory]`, and `[Others]` inbox filter rules in GoDaddy Webmail.

---

## 3. Strategic Positioning & Constraints
- **Two-Sided Platform:** Serves both **Indian corporates/LLPs/resident investors** seeking compliant foreign audits and **international audit/advisory firms** seeking intake and audit processing support.
- **Non-CA-Firm Boundary:** APR Audit is explicitly **not** a CA or statutory audit firm. Audit opinions and reports are issued solely by the independent participating international firm in the relevant foreign jurisdiction.
- **Automated Intake With Graceful Fallback:** Both forms post JSON directly to `/api/submit-requirement` and `/api/submit-enquiry` on Vercel Functions; until mail secrets (`SMTP_PASS` or `RESEND_API_KEY`) are configured in Vercel (or when testing via local `vite preview`), the frontend automatically offers the **Copy email draft** + `mailto:` fallback panel without losing submissions.

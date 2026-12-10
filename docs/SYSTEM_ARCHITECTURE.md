# APR Audit — System Architecture
**File:** `docs/SYSTEM_ARCHITECTURE.md`  
**Status:** Active | **Version:** 2.1.0  
**Repository:** [harshjsh01/apraudit](https://github.com/harshjsh01/apraudit)

---

## 1. Current Architecture (Vite + TypeScript + Three.js Multi-Page App)

APR Audit is built as a **6-page Vite 6 + strict TypeScript Multi-Page Application (MPA)** compiled to `dist/` and deployed on Vercel (`https://apraudit.in/`).

```text
+-----------------------------------------------------------------------------+
|                              Visitor Browser                                |
|                                                                             |
|  index.html ──► platform.html ──► jurisdictions.html ──► services.html      |
|      │                                                         │            |
|      ├──► src/main.ts + src/styles/main.css (@view-transition) ◄┘           |
|      ├──► src/three/globeScene.ts (Three.js #apr-bg-globe on all 6 pages)   |
|      ├──► src/data/countryFlags.ts (27 bundled 4:3 vector SVGs)             |
|      └──► requirements.html / contact.html                                  |
|               │                                                             |
|               ▼                                                             |
|   Accessible Validation + mailto:contact@apraudit.in + Copy Draft Panel     |
+-----------------------------------------------------------------------------+
```

### 1.1 Key Characteristics
- **Multi-Page Rollup Build (`vite.config.ts`):** Sets `root: "src/pages"`, `publicDir: "public"`, and `outDir: "dist"` so all 6 HTML entrypoints (`src/pages/index.html`, `platform.html`, `jurisdictions.html`, `services.html`, `requirements.html`, `contact.html`) stay cleanly organized outside the repo root while compiling flat into `dist/` under `tsc --noEmit && vite build`.
- **Code-Split Three.js Full-Page Background Scene:** `src/three/globeScene.ts` renders an unframed, fixed full-viewport auto-rotating 3D Earth (`#apr-bg-globe`) behind all 6 pages using Natural Earth 110m dot-matrix land and coastline points (`src/data/earthDots.ts`: 15,896 land + 4,416 coast dots), a solid ocean occlusion sphere, custom Fresnel atmosphere shader, gold/cyan audit-network arcs, scroll-linked parallax tilt, gentle rotation under `prefers-reduced-motion: reduce`, and a footer Pause/Play toggle (`#globe-toggle`).
- **System Light/Dark Theme + Sun/Moon Toggle:** Uses `<meta name="color-scheme" content="light dark" />` with an inline FOUC-prevention script, CSS `:root:has(> head > meta[name="color-scheme"])` rules, `light-dark()` + `@media (prefers-color-scheme: dark)` fallbacks, a two-state header Sun/Moon `#theme-toggle` button (`localStorage`), radial `--hero-halo` reading scrims for Light-mode legibility, and live Three.js theme palette updates.
- **Bundled Vector Country Flags (`src/data/countryFlags.ts`):** Imports only the 27 featured 4:3 SVG flags from `flag-icons` (inlined via Vite or emitted as local hashed SVGs) and mounts decorative `<span class="country-flag" aria-hidden="true">` icons on jurisdiction pills (`jurisdictions.html`) and country checkboxes (`requirements.html`).
- **Native Browser Primitives:** Cross-document `@view-transition`, scroll-driven CSS reveals, native `<details>`/`<summary>` accordions, and a single-tree `<nav>` (`ResizeObserver`) switching smoothly between inline links and an anchored `popover="auto"` menu.

---

## 2. CSS Design System (`src/styles/main.css`)

| Semantic Token | Light Value | Dark Value | Usage |
| :--- | :--- | :--- | :--- |
| `--heading` | `#0a1f33` | `#f0f5fb` | Headings, card titles, brand name |
| `--ink` | `#0c1926` | `#e6eef7` | Primary body copy and hero lead copy |
| `--muted` | `#243447` | `#a6b7ca` | Descriptions, notes, metric labels |
| `--bg` | `#eef3f9` | `#040d18` | Canvas & page base background behind globe |
| `--surface` | `rgba(255,255,255,0.92)` | `rgba(10,26,44,0.78)` | Cards, metric pills, form shells, chips |
| `--hero-halo` | `rgba(244,248,253,0.92)` | `rgba(4,13,24,0.56)` | Seamless radial backdrop under hero copy |
| `--gold` / `--gold-bright` | `#a56e1c` / `#9e6514` | `#c98f32` / `#e8be70` | Primary CTAs, eyebrows, active highlights |

### Responsive Layout Rules
- **Adaptive Header (`ResizeObserver`):** Measures inline `<nav>` overflow (`scrollWidth <= clientWidth`) and switches dynamically between inline desktop navigation (`header.is-wide`) and a native `popover="auto"` drawer button (`.menu-button`).
- **Fluid Grids:** Uses CSS Grid `auto-fit` / `minmax()`, `.split2`, `.req-shell`, `.g4`, and `.g3` with `clamp()` typography and zero horizontal overflow tested from `360px` up to desktop (`1440px`).

---

## 3. Form Submission & Validation Architecture (`src/ui/forms.ts`)

### 3.1 `contact.html` (`#enquiry`)
- Uses `novalidate` with accessible blur/submit validation (`aria-invalid`, `aria-describedby`, `:user-invalid` styling, and a polite live announcer).
- Composes `name`, `org`, `role`, `country`, `email`, and `msg` into `mailto:contact@apraudit.in?subject=...&body=...` and reveals an in-page `.draft-status` panel with a **Copy email draft** button.

### 3.2 `requirements.html` (`#req`)
- Pre-populates `svc` and `jur` checkboxes from URL query parameters (`?country=...`, `?service=...`), supports `#req-jur-search` live filtering while preserving checked selections, and updates a sticky **Your intake brief** sidebar (`Live Summary`).
- Validates services (`svc`), jurisdictions (`jur`), `company`, `cname`, valid `email`, and checked `#consent`.
- Composes structured `REQUIREMENT` + `CONTACT` sections into `mailto:contact@apraudit.in` plus the in-page **Copy email draft** fallback panel.

---

## 4. SEO & Crawl Configuration
- **Canonical URLs:** All 6 pages declare matching `<link rel="canonical">` and OpenGraph `og:url` metadata under `https://apraudit.in/`.
- **Crawler Files (`public/`):** `robots.txt` allows `/` and declares `Sitemap: https://apraudit.in/sitemap.xml`; `sitemap.xml` indexes all 6 routes (`index.html`, `platform.html`, `jurisdictions.html`, `services.html`, `requirements.html`, `contact.html`).

---

## 5. Planned Phase 2 Architecture (Next Backend Upgrade)
When upgrading from `mailto:` to direct server-side email delivery:
1. **Vercel Serverless Endpoints (`/api/submit-requirement`, `/api/submit-enquiry`):** Accept validated form JSON via `fetch`, generate a tracking Reference ID (e.g. `APR-YYYY-XXXX`), render a clean HTML triage summary table, and send directly to `contact@apraudit.in` with `Reply-To` set to the client's email and structured subject prefixes (`[APR-REQ] [Countries] [Service] Company (Ref)` / `[APR-ENQ]`).
2. **GoDaddy Inbox Organization:** Configure inbox filter rules in `contact@apraudit.in` on those subject tags to auto-sort incoming leads into team triage folders.
3. **API & Schema Documentation:** Add `docs/API_SPEC.md` (and `docs/DATABASE.md` if persistence is added) alongside the endpoints.

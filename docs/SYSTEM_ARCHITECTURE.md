# APR Audit — System Architecture
**File:** `docs/SYSTEM_ARCHITECTURE.md`  
**Status:** Active | **Version:** 2.1.0  
**Repository:** [harshjsh01/apraudit](https://github.com/harshjsh01/apraudit)

---

## 1. Current Architecture (Vite + TypeScript + Three.js Multi-Page App)

APR Audit is built as a **7-page Vite 6 + strict TypeScript Multi-Page Application (MPA)** compiled to `dist/` and deployed on Vercel (`https://apraudit.in/`).

```text
+-----------------------------------------------------------------------------+
|                              Visitor Browser                                |
|                                                                             |
|  index.html ──► platform.html ──► jurisdictions.html ──► services.html      |
|      │                                                         │            |
|      ├──► src/main.ts + src/styles/main.css (@view-transition) ◄┘           |
|      ├──► src/three/globeScene.ts (Three.js #apr-bg-globe on all 7 pages)   |
|      ├──► src/data/countryFlags.ts (27 bundled 4:3 vector SVGs)             |
|      └──► requirements.html / firm-registration.html / contact.html         |
|               │                                                             |
|               ▼                                                             |
|   POST /api/submit-requirement, /api/register-firm, /api/submit-enquiry     |
|               │                                                             |
|               ▼                                                             |
|   GoDaddy SMTP / Resend -> Labeled HTML Email ([APR-FIRM]/[APR-REQ]/[ENQ])  |
|   (+ Copy Draft / mailto: fallback when server mail env is unset/offline)   |
+-----------------------------------------------------------------------------+
```

### 1.1 Key Characteristics
- **Multi-Page Rollup Build (`vite.config.ts`):** Sets `root: "src/pages"`, `publicDir: "public"`, and `outDir: "dist"` so all 7 HTML entrypoints (`src/pages/index.html`, `platform.html`, `jurisdictions.html`, `services.html`, `requirements.html`, `firm-registration.html`, `contact.html`) stay cleanly organized outside the repo root while compiling flat into `dist/` under `tsc --noEmit && vite build`.
- **Code-Split Three.js Full-Page Background Scene:** `src/three/globeScene.ts` renders an unframed, fixed full-viewport auto-rotating 3D Earth (`#apr-bg-globe`) behind all 7 pages using Natural Earth 110m dot-matrix land and coastline points (`src/data/earthDots.ts`: 15,896 land + 4,416 coast dots), a solid ocean occlusion sphere, custom Fresnel atmosphere shader, gold/cyan audit-network arcs, scroll-linked parallax tilt, gentle rotation under `prefers-reduced-motion: reduce`, and a footer Pause/Play toggle (`#globe-toggle`).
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

## 3. Form Submission & Validation Architecture (`src/ui/forms.ts` + `api/`)

### 3.1 `src/pages/contact.html` (`#enquiry` -> `POST /api/submit-enquiry`)
- Uses `novalidate` with accessible blur/submit validation (`aria-invalid`, `aria-describedby`, `:user-invalid` styling, and a polite live announcer) plus offscreen honeypot (`#enq-website`).
- Sends validated JSON to `/api/submit-enquiry`, generates Reference ID `APR-YYYY-EXXXXX`, tags `[APR-ENQ] [RoleTag] [Country] Sender`, and delivers HTML + text email with `Reply-To` directly to `contact@apraudit.in`.
- Falls back cleanly to `.draft-status` (`Copy email draft` / `Open email app`) if `/api` is unavailable or mail credentials are unset.

### 3.2 `src/pages/requirements.html` (`#req` -> `POST /api/submit-requirement`)
- Pre-populates `svc` and `jur` checkboxes from URL query parameters (`?country=...`, `?service=...`), supports `#req-jur-search` live filtering while preserving checked selections, and updates a sticky **Your intake brief** sidebar (`Live Summary`).
- Validates services (`svc`), jurisdictions (`jur`), `company`, `cname`, valid `email`, and checked `#consent` (plus offscreen `#req-website` honeypot).
- Sends structured JSON to `/api/submit-requirement`, generates `APR-YYYY-RXXXXX`, tags `[APR-REQ] [Countries] [ServiceTag] Company`, and delivers an HTML triage email to `contact@apraudit.in` (with `Copy email draft` fallback). See [`docs/API_SPEC.md`](API_SPEC.md).

---

## 4. SEO & Crawl Configuration
- **Canonical URLs, Icons & Social Meta:** All 7 pages declare `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />`, `<link rel="canonical">`, `hreflang` (`en-IN`, `en`, `x-default`), OpenGraph (`og:site_name`, `og:locale`, `og:image` pointing to `https://apraudit.in/og-image.png`), Twitter `summary_large_image` cards, `site.webmanifest`, PNG icons (`icon-48.png`, `icon-192.png`, `icon-512.png`, `apple-touch-icon.png`), and Light/Dark `theme-color` metadata.
- **Structured Data (JSON-LD):** Inline `<script type="application/ld+json">` graphs provide `Organization` (with `512×512` `ImageObject` logo plus Jaipur & Mumbai `PostalAddress`) + `WebSite` on `index.html`, `FAQPage` + `BreadcrumbList` on `platform.html`, `Service` + `OfferCatalog` on `services.html`, `ContactPage` on `contact.html`, and `BreadcrumbList` across all subpages.
- **Crawler & Instant-Indexing Files (`public/`):** `robots.txt` explicitly permits `Googlebot`, `Google-Extended` (Gemini), `Bingbot`, `DuckDuckBot`, `Applebot`, `YandexBot`, `GPTBot`, `OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, `Perplexity-User`, `ClaudeBot`, `anthropic-ai`, and `Meta-ExternalAgent` (`Disallow: /api/`) and declares `Sitemap: https://apraudit.in/sitemap.xml`; `sitemap.xml` indexes all 7 routes with `lastmod`, `changefreq`, and `priority`; `llms.txt` and `llms-full.txt` provide clean plain-text context for AI answer engines; `e7a9c4b2f8d14a6093c5e1b8f0d429a7.txt` verifies instant **IndexNow** submissions for Bing, Edge, DuckDuckGo, Yahoo, and Yandex.

---

## 5. Planned Next Evolution (Database & Client Portal)
When adding persistence beyond email triage:
1. Store requirement tickets in a database (e.g., Neon Postgres / Upstash) and document schemas in `docs/DATABASE.md`.
2. Add shared layout partials/templating if page count grows beyond 7 HTML entrypoints.

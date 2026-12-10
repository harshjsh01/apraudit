# APR Audit — System Architecture
**File:** `docs/SYSTEM_ARCHITECTURE.md`  
**Status:** Active | **Version:** 1.0.0  
**Repository:** [harshjsh01/apraudit](https://github.com/harshjsh01/apraudit)

---

## 1. Current Architecture (Vite + TypeScript + Three.js Multi-Page App)

APR Audit is built as a **6-page Vite + TypeScript Multi-Page Application (MPA)** deployed as static assets (`dist/`) on Vercel (`https://apraudit.in/`).

```text
+-------------------------------------------------------------------------+
|                            Visitor Browser                              |
|                                                                         |
|  index.html ──► platform.html ──► jurisdictions.html ──► services.html  |
|      │                                                         │        |
|      ├──► src/main.ts + src/styles/main.css (@view-transition) ◄┘       |
|      ├──► src/three/globeScene.ts (Three.js WebGL — lazy on index.html) |
|      └──► requirements.html / contact.html                              |
|               │                                                         |
|               ▼                                                         |
|   Accessible Validation + mailto:contact@apraudit.in + Copy Draft UI    |
+-------------------------------------------------------------------------+
```

### 1.1 Key Characteristics
- **Multi-Page Rollup Build (`vite.config.ts`):** Compiles 6 clean HTML entrypoints (`index.html`, `platform.html`, `jurisdictions.html`, `services.html`, `requirements.html`, `contact.html`) with strict TypeScript checking (`tsc --noEmit && vite build`).
- **Code-Split Three.js Full-Page Background Scene:** `src/three/globeScene.ts` renders an unframed, fixed full-viewport rotating 3D Earth (`#apr-bg-globe`) using Natural Earth 110m dot-matrix land and coastline points (`src/data/earthDots.ts`: 15,896 land + 4,416 coast dots), a solid ocean occlusion sphere, custom Fresnel atmosphere shader, gold/cyan audit-network arcs, scroll-linked parallax tilt, and footer Pause/Play toggle (`#globe-toggle`).
- **System Light/Dark Theme + Sun/Moon Toggle:** Uses `<meta name="color-scheme" content="light dark" />` with an inline FOUC-prevention script, CSS `:root:has(> head > meta[name="color-scheme"])` mapping, `light-dark()` + `@media (prefers-color-scheme: dark)` fallbacks, a two-state header Sun/Moon `#theme-toggle` button (`localStorage`), and live Three.js theme palette updates.
- **Native Browser Primitives:** Cross-document `@view-transition`, scroll-driven CSS reveals, native `<details>`/`<summary>` accordions with `::details-content` animation, and a single-tree `<nav>` switching between inline links and anchored `popover="auto"` menu.

---

## 2. CSS Design System (`style.css`)

| Token / Rule | Value | Usage |
| :--- | :--- | :--- |
| `--navy` | `#0f2a43` | Primary brand dark navy (hero, header CTA, footer/contact box, headings) |
| `--navy2` | `#17395a` | Secondary navy (links, hero gradient, button hover) |
| `--ink` | `#1b2430` | Body copy |
| `--muted` | `#5b6675` | Lead paragraphs, card descriptions, legal copy, notes |
| `--line` | `#dfe4ea` | Borders, dividers, chip outlines, FAQ separators |
| `--bg` | `#ffffff` | Primary surface |
| `--soft` | `#f4f6f9` | Alternating section background (`.alt`) |
| `--gold` | `#b9812a` | Accent buttons, eyebrows, focus rings, `.letter` badges |
| `--goldsoft` | `#f6ecd9` | Highlighted chip (`.chip.more`) and `.notice` banner background |

### Responsive Breakpoints
- **`max-width: 900px`:** `.g4` drops from 4 columns to 2 columns; `.g3` collapses from 3 columns to 1 column.
- **`max-width: 760px`:** `nav a:not(.cta)` hides secondary header links (leaving brand + `Submit requirement` CTA); `.split` and `.split2` collapse to 1 column.
- **`max-width: 620px`:** `.g4`, `.g2`, and form `.row` collapse to 1 column; section vertical padding reduces from `72px` to `54px`.

---

## 3. Form Submission & Validation Architecture

### 3.1 `index.html` (`#enquiry`)
- Prevents default submit (`e.preventDefault()`).
- Validates non-empty `name` and email matching `/^\S+@\S+\.\S+$/`.
- Encodes `name`, `org`, `role`, `country`, `email`, and `msg` into `mailto:contact@apraudit.in?subject=...&body=...`.

### 3.2 `requirements.html` (`#req`)
- Helper `vals(name)` collects comma-separated checked values for `svc` and `jur`.
- Validates:
  1. Non-empty `company`, non-empty `cname`, and valid `email` (`/^\S+@\S+\.\S+$/`).
  2. At least one service (`svc`) and at least one jurisdiction (`jur`).
  3. Checked `#consent` checkbox.
- Encodes structured `REQUIREMENT` + `CONTACT` sections into `mailto:contact@apraudit.in?subject=...&body=...`.

---

## 4. SEO & Crawl Configuration
- **Canonical URLs:** `https://apraudit.in/` (`index.html`) and `https://apraudit.in/requirements.html` (`requirements.html`).
- **OpenGraph:** `og:title`, `og:description`, `og:url`, `og:type`, plus `<meta name="theme-color" content="#0f2a43">`.
- **Crawler Files:** `robots.txt` allows `/` and declares `Sitemap: https://apraudit.in/sitemap.xml`; `sitemap.xml` lists both pages.

---

## 5. Planned Phase 2 Architecture (Future Evolution — Not Yet Built)
When upgrading from `mailto:` to a live intake backend:
1. **Form API Endpoint:** Replace `window.location.href = 'mailto:...'` with `fetch('/api/enquiries', { method: 'POST', ... })` backed by validation, spam protection, and transactional email delivery to `contact@apraudit.in`.
2. **Templating / Component Reuse:** Extract duplicated header, footer, jurisdiction list, and service list into a lightweight static generator or component framework so shared edits happen in one place.
3. **API & Database Docs:** Introduce `docs/API_SPEC.md` and `docs/DATABASE.md` once endpoints and persistence schemas are designed.

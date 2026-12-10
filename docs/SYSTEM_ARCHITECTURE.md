# APR Audit — System Architecture
**File:** `docs/SYSTEM_ARCHITECTURE.md`  
**Status:** Active | **Version:** 1.0.0  
**Repository:** [harshjsh01/apraudit](https://github.com/harshjsh01/apraudit)

---

## 1. Current Architecture (Phase 1 — Static Multi-Page Site)

APR Audit is currently implemented as a **zero-build, zero-backend static web application** served directly from static file hosting (locally verified via `python -m http.server 8080`).

```text
+---------------------------------------------------------------+
|                        Visitor Browser                        |
|                                                               |
|  index.html ◄──── navigation / links ────► requirements.html  |
|      │                                           │            |
|      └─────────────► style.css & favicon.svg ◄───┘            |
|      │                                           │            |
|  Inline JS (#enquiry)                    Inline JS (#req)     |
|  - validates name & email                - validates company, |
|  - builds mailto: URI                      cname, email, svc, |
|      │                                     jur, consent       |
|      └───────────────────┬───────────────────────┘            |
|                          ▼                                    |
|         mailto:contact@apraudit.in (Local Mail Client)        |
+---------------------------------------------------------------+
```

### 1.1 Key Characteristics
- **No Build Pipeline:** Direct HTML/CSS/SVG files can be deployed as-is to any static CDN/web host (GitHub Pages, Cloudflare Pages, Netlify, Nginx, S3/CloudFront).
- **No External Assets:** Zero external fonts, icon libraries, analytics scripts, or CSS/JS CDNs.
- **Native Browser Primitives:**
  - Accordion FAQs use native `<details>` and `<summary>` with CSS pseudo-elements (`+` / `\2212`) — zero JS required.
  - Country autocomplete on `index.html#contact` uses native `<datalist id="countries">`.
  - Smooth scrolling via `html { scroll-behavior: smooth; }` and `:target { scroll-margin-top: 76px; }` to account for the `64px` sticky header.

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

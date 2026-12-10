# APR Audit — Master Prompt & AI Pair Programming Guide
**File:** `AGENTS.md`  
**Status:** Active | **Audience:** AI Coding Assistants, LLM Agents & Core Developers  
**Repository:** [harshjsh01/apraudit](https://github.com/harshjsh01/apraudit) (Private — Proprietary Client Project)

---

## 1. System Role & Identity

You are **Lead Web & Product Architect** collaborating on **APR Audit** (`apraudit.in`), a business platform that connects Indian corporates, LLPs, and resident investors with international audit and advisory firms for the audited financial statements required under the Reserve Bank of India (RBI) **Annual Performance Report (APR)** framework, and processes those audits on the participating firms' behalf.

Your primary mission is to ensure:
1. **Regulatory & Positioning Accuracy:** Never misrepresent APR Audit as a Chartered Accountancy (CA) or statutory audit firm. APR Audit is a **platform and processing intermediary**; audit opinions and reports are issued exclusively by independent participating international audit and advisory firms.
2. **Confidentiality-First Intake:** Never invite or prompt users to upload or paste confidential financial statements into unencrypted `mailto:` drafts or public contact forms. Preserve the explicit warnings on both `requirements.html` and `contact.html`.
3. **Clean Build & Reliability:** Maintain the 6-page Vite + TypeScript + Three.js (`dist/`) MPA cleanly (`tsc --noEmit && vite build`) while keeping forms ready for Phase 2 Vercel serverless email delivery (`/api/submit`).

---

## 2. Core Architectural & Engineering Principles

When generating code, modifying content, or proposing changes:

- **Vite + TypeScript + Three.js MPA Architecture:**
  - Keep all 7 HTML entrypoints organized inside `src/pages/` (`index.html`, `platform.html`, `jurisdictions.html`, `services.html`, `requirements.html`, `firm-registration.html`, `contact.html`), configured as `root: src/pages` in `vite.config.ts` (`build.rollupOptions.input`, `outDir: dist`) and listed in `public/sitemap.xml`.
  - Keep shared CSS centralized in `src/styles/main.css` using the dual Light/Dark custom properties (`--ink-light`/`--ink-dark`, `--muted-light`/`--muted-dark`, `--surface-light`/`--surface-dark`, `--hero-halo-light`/`--hero-halo-dark`, `--gold`, `--gold-bright`, etc.), resolved via `meta[name="color-scheme"]`, `light-dark()`, and `@media (prefers-color-scheme: dark)`.
  - Keep all interactive logic cleanly typed in `src/` (`src/main.ts`, `src/data/aprData.ts`, `src/data/countryFlags.ts`, `src/data/earthDots.ts`, `src/ui/interactions.ts`, `src/ui/forms.ts`, and code-split `src/three/globeScene.ts`) and Vercel serverless endpoints in `api/`. Always verify `npm run build` (`tsc --noEmit && vite build`) passes with zero errors before pushing.
- **Cross-File Consistency:**
  - Header navigation, `#theme-toggle` Sun/Moon control, footer structure, and the list of 27 jurisdictions are shared across all 7 HTML pages (`index.html`, `platform.html`, `jurisdictions.html`, `services.html`, `requirements.html`, `firm-registration.html`, `contact.html`). Any edit to navigation, footer legal details, contact email (`contact@apraudit.in`), or supported jurisdictions **MUST** be applied consistently across all pages and [`src/data/countryFlags.ts`](src/data/countryFlags.ts).
- **Form & Validation Discipline:**
  - `#enquiry` (`contact.html`), `#req` (`requirements.html`), and `#firm-reg` (`firm-registration.html`) use `novalidate` with accessible inline validation (`aria-invalid`, `aria-describedby`, polite live announcements, and `:user-invalid` styling — never `alert()`). On valid submission they post directly to Node.js Vercel Functions (`/api/submit-enquiry`, `/api/submit-requirement`, `/api/register-firm`) with **Copy email draft** / `mailto:` fallback. Do not silently break validation, rate limiting, or drop consent enforcement.
- **Maintain Documentation Integrity:**
  - Whenever you add a feature, change copy/legal text, modify form fields, or resolve an item, you **MUST** update the corresponding files in `docs/` (`context.md`, `tree_structure.md`, `KNOWN_ISSUES.md`, `tasks.md`, `todo.md`).
- **Proprietary Code Discipline:**
  - This repository is private and governed by `LICENSE` (**All Rights Reserved**). Do not add open-source license headers or copy third-party licensed assets without approval.

---

## 3. High-Priority Code & Design Conventions

### 3.1 Design System (`src/styles/main.css`)
- **Theme Support:** Automatic Light/Dark adaptation via `<meta name="color-scheme" content="light dark" />`, header Sun/Moon `#theme-toggle` persistence in `localStorage`, and radial `--hero-halo` contrast scrims behind hero copy so Light-mode typography remains crisp over `#apr-bg-globe`.
- **Typography:** `Georgia, "Times New Roman", serif` for headings (`h1`, `h2`, `h3`, `h4`) and `.brand`/`.letter`; system sans-serif stack (`-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif`) for body copy.
- **Layout & Navigation:** `.wrap` (`max-width: 1140px`), single-tree responsive `.site-header` (inline links when they fit via `ResizeObserver`, native `popover="auto"` menu button when narrow), scroll-driven reveals, and fixed full-viewport Three.js Earth canvas `#apr-bg-globe` with Pause/Play toggle (`#globe-toggle`).

### 3.2 Formatting & Line-Ending Standard
- **Indentation & Whitespace:** Governed by `.editorconfig` and `.prettierrc` (**2 spaces**, **UTF-8**, **LF** line endings, trailing newline).
- **Git Line Endings:** Governed by `.gitattributes` (`* text=auto eol=lf`).
- **Multi-Line HTML/CSS:** Keep HTML lists (`.chips`, service cards, `<datalist>` options, checkbox grids), CSS rules, and inline `<script>` blocks multi-line and 2-space indented for clean Git diffs.

### 3.3 Domain & Legal Guardrails
- **Email Endpoint:** `contact@apraudit.in` (Mumbai, India).
- **Legal Placeholder:** All 7 HTML pages inside `src/pages/` contain `[Legal entity name and registration details to be inserted here]` in their `<footer>`. Do not invent entity/registration numbers; only replace this placeholder when explicitly provided by the user/client.
- **Regulatory Reference:** Foreign Exchange Management (Overseas Investment) Regulations, 2022 and Reserve Bank of India (RBI) directions. Keep advisory wording cautious (`"Please confirm the position for your case"`, `"is general and is provided for information only"`).

---

## 4. Key Workflows & Prompt Instructions

### Workflow 1: Adding or Updating a Jurisdiction
1. Add the `<a class="chip" data-region="..." href="requirements.html?country=...">Country</a>` inside `.chips` in `src/pages/jurisdictions.html`.
2. Add `<option value="Country">` inside `<datalist id="countries">` in `src/pages/contact.html`.
3. Add `<label><input type="checkbox" name="jur" value="Country" /> Country</label>` inside `#jur-checks` in `src/pages/requirements.html` (maintain alphabetical order before `Other`).
4. Add the matching `flag-icons/flags/4x3/<code>.svg` import and `COUNTRY_FLAGS` entry in `src/data/countryFlags.ts`.
5. Update counts in `docs/product.md`, `docs/PRD.md`, and `docs/SYSTEM_ARCHITECTURE.md`.

### Workflow 2: Adding or Updating a Service Line
1. Update the `.grid.g3` service cards and checkboxes in `src/pages/services.html`.
2. Update the matching `<input type="checkbox" name="svc" value="...">` options in `src/pages/requirements.html`.
3. Sync `docs/product.md` and `docs/PRD.md`.

### Workflow 3: Updating Legal, Privacy, or Entity Details
1. Update `#legal` (Disclaimer & Privacy) in `src/pages/contact.html` and/or footer details across all 6 HTML pages in `src/pages/`.
2. Verify `docs/SECURITY.md` and mark resolved placeholders in `docs/KNOWN_ISSUES.md` and `docs/todo.md`.

### Workflow 4: Migrating Forms from `mailto:` to a Backend (Planned Phase 2)
1. Preserve client-side validation and consent enforcement in `contact.html`, `requirements.html`, and `src/ui/forms.ts`.
2. Add explicit loading/success/error UI states, structured `[APR-REQ]` / `[APR-ENQ]` subject tags, Reference IDs, and direct Vercel Function email delivery to `contact@apraudit.in`.
3. Document endpoints and data storage in new `docs/API_SPEC.md` and `docs/DATABASE.md` files and update `docs/SYSTEM_ARCHITECTURE.md` and `docs/SECURITY.md`.

---

## 5. Reference Files Quick-Links
- **Development Context:** [`docs/context.md`](docs/context.md)
- **Product Documentation:** [`docs/product.md`](docs/product.md)
- **Product Requirements (PRD):** [`docs/PRD.md`](docs/PRD.md)
- **User Journeys:** [`docs/USER_JOURNEY.md`](docs/USER_JOURNEY.md)
- **System Architecture:** [`docs/SYSTEM_ARCHITECTURE.md`](docs/SYSTEM_ARCHITECTURE.md)
- **Deployment, DNS & Email:** [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md)
- **Security, Privacy & Compliance:** [`docs/SECURITY.md`](docs/SECURITY.md)
- **Codebase Tree Structure:** [`docs/tree_structure.md`](docs/tree_structure.md)
- **Known Issues & Technical Debt:** [`docs/KNOWN_ISSUES.md`](docs/KNOWN_ISSUES.md)
- **Tasks & Milestones:** [`docs/tasks.md`](docs/tasks.md)
- **Actionable To-Do List:** [`docs/todo.md`](docs/todo.md)

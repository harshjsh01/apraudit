# APR Audit Website

Multi-page **Vite + TypeScript + Three.js** business website for **APR Audit** (`apraudit.in`) — a platform connecting Indian corporates with international audit and advisory firms for the audited financial statements required for the Reserve Bank of India (RBI) Annual Performance Report (APR) under India's overseas investment framework.

## Key Features

- **7 Dedicated Pages:** Overview (`index.html`), Platform & FAQ (`platform.html`), Jurisdictions Explorer (`jurisdictions.html`), Services & Bundle Builder (`services.html`), Corporate Requirement Intake (`requirements.html`), International Firm Registration (`firm-registration.html`), and Contact & Legal (`contact.html`).
- **Full-Viewport 3D Earth Background:** Interactive Three.js WebGL dot-matrix Earth (`20,312` Natural Earth 110m points across land & coastlines), auto-rotating by default with drag/scroll parallax and a footer Pause/Play toggle (`#globe-toggle`).
- **System Light/Dark Mode + Sun/Moon Toggle:** Automatically follows system `prefers-color-scheme`, supports manual header override via `#theme-toggle`, and synchronizes both CSS semantic tokens and the live Three.js globe palette.
- **27+ Featured Jurisdictions with Bundled Vector Flags:** Official 4:3 SVG flags bundled locally via `flag-icons` on both country filter pills (`jurisdictions.html`) and requirement checkboxes (`requirements.html`).

## Project Structure

```text
.
├── AGENTS.md                   # Master AI agent guide, conventions, and workflows
├── api/                        # Vercel Functions (Node.js runtime) for direct email delivery
│   ├── _lib/intakeMailer.ts    # Nodemailer/Resend transport, attachments, rate limits & tags
│   ├── submit-requirement.ts   # POST /api/submit-requirement handler + Custom Metrics
│   ├── submit-enquiry.ts       # POST /api/submit-enquiry handler + Custom Metrics
│   └── register-firm.ts        # POST /api/register-firm multipart handler + <= 4 MB deck upload
├── package.json                # Vite, TypeScript, Three.js, @vercel/functions, nodemailer, flag-icons
├── tsconfig.json               # Strict TypeScript configuration
├── vite.config.ts              # Multi-page Rollup config (root: src/pages -> dist/)
├── vercel.json                 # Vercel static route and security headers config
├── public/
│   ├── favicon.svg             # SVG brand icon
│   ├── robots.txt              # Search engine crawler rules
│   └── sitemap.xml             # XML sitemap for all 6 pages on apraudit.in
├── src/
│   ├── main.ts                 # Shared entrypoint (lazy-loads Three.js globe when #apr-bg-globe exists)
│   ├── vite-env.d.ts           # Vite client asset type declarations (.svg imports)
│   ├── pages/                  # 7 Multi-Page HTML entrypoints (output flat to dist/)
│   │   ├── index.html          # Overview, A-P-R-Audit model, FYE deadline helper & partner CTA
│   │   ├── platform.html       # 4-step workflow, corporate/audit-firm tabs, and FAQ accordion
│   │   ├── jurisdictions.html  # Regional filter, search & vector flags for 27+ jurisdictions
│   │   ├── services.html       # 7 overseas entity service lines with multi-service bundle builder
│   │   ├── requirements.html   # Structured corporate intake, country flags & live summary
│   │   ├── firm-registration.html # International audit/advisory firm onboarding & <= 4 MB upload
│   │   └── contact.html        # General enquiries form, Mumbai office details, and Legal/Privacy
│   ├── data/
│   │   ├── aprData.ts          # Typed domain constants (globe hubs & APR deadline guidance)
│   │   ├── countryFlags.ts     # 27 bundled 4:3 SVG flag assets and createCountryFlag() helper
│   │   └── earthDots.ts        # Natural Earth 110m dot-matrix dataset (15,896 land + 4,416 coast)
│   ├── styles/
│   │   └── main.css            # Shared Light/Dark design system, halos, @view-transition & nav
│   ├── three/
│   │   └── globeScene.ts       # Three.js 3D Earth, arcs, signals, pins, theme sync & pause controls
│   └── ui/
│       ├── forms.ts            # Inline validation, query prefill, country flags, mailto + Copy Draft
│       └── interactions.ts     # Theme toggle, popover navbar, 3D tilt, tabs, filters & FAQ toggle
├── LICENSE                     # Proprietary / All Rights Reserved license
├── README.md                   # Project documentation
└── docs/                       # Modular product, architecture, security, deployment & task docs
```

## Running Locally

```bash
npm install
npm run dev
```

Or preview the production build locally:

```bash
npm run build
npm run preview
```

Then open `http://localhost:8080/` in your browser.

## Documentation

AI coding agents and contributors should start with [`AGENTS.md`](AGENTS.md) and consult the modular specification files in [`docs/`](docs/):

- [`AGENTS.md`](AGENTS.md) — Master AI guide, design tokens, and edit workflows
- [`docs/context.md`](docs/context.md) — Domain background (RBI APR / FEMA OI 2022) and project snapshot
- [`docs/product.md`](docs/product.md) & [`docs/PRD.md`](docs/PRD.md) — Product model, personas, and requirements
- [`docs/USER_JOURNEY.md`](docs/USER_JOURNEY.md) — Corporate and audit firm user flows
- [`docs/SYSTEM_ARCHITECTURE.md`](docs/SYSTEM_ARCHITECTURE.md) — Vite + TypeScript + Three.js MPA architecture and CSS system
- [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) — Vercel hosting, GoDaddy DNS, and email setup guide
- [`docs/API_SPEC.md`](docs/API_SPEC.md) — Serverless form endpoints, subject tags, SMTP env vars & metrics
- [`docs/SECURITY.md`](docs/SECURITY.md) — Confidentiality, privacy, and regulatory boundaries
- [`docs/tree_structure.md`](docs/tree_structure.md) — Annotated repository map
- [`docs/KNOWN_ISSUES.md`](docs/KNOWN_ISSUES.md) — Open placeholders and known limitations
- [`docs/tasks.md`](docs/tasks.md) & [`docs/todo.md`](docs/todo.md) — Milestones and pre-launch checklist

## License

Proprietary — **All Rights Reserved**. See [LICENSE](LICENSE) for full terms.

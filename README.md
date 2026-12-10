# APR Audit Website

Multi-page **Vite + TypeScript + Three.js** business website for **APR Audit** (`apraudit.in`) — a platform connecting Indian corporates with international audit and advisory firms for the audited financial statements required for the Reserve Bank of India (RBI) Annual Performance Report (APR) under India's overseas investment framework.

## Project Structure

```text
.
├── AGENTS.md                   # Master AI agent guide, conventions, and workflows
├── index.html                  # Overview & interactive Three.js 3D globe hero
├── platform.html               # 4-step workflow, corporate/audit-firm tabs, and FAQ accordion
├── jurisdictions.html          # Regional filter & search explorer for 27+ jurisdictions
├── services.html               # 7 overseas entity service lines with multi-service bundle builder
├── requirements.html           # Structured intake form with live summary sidebar
├── contact.html                # General enquiries form, Mumbai office details, and Legal/Privacy
├── package.json                # Vite, TypeScript, Three.js, and @oddbird/popover-polyfill
├── tsconfig.json               # Strict TypeScript configuration
├── vite.config.ts              # Multi-page Rollup build inputs
├── vercel.json                 # Vercel static route and security headers config
├── public/
│   ├── favicon.svg             # SVG brand icon
│   ├── robots.txt              # Search engine crawler rules
│   └── sitemap.xml             # XML sitemap for all 6 pages on apraudit.in
├── src/
│   ├── main.ts                 # Shared entrypoint (lazy-loads Three.js only when #apr-globe exists)
│   ├── data/aprData.ts         # Typed domain constants (globe hubs & APR deadline guidance)
│   ├── styles/main.css         # Shared design system, @view-transition, scroll reveals, 3D card tilt
│   ├── three/globeScene.ts     # Three.js WebGL 3D globe, arcs, signals, pins & offscreen pause
│   └── ui/
│       ├── forms.ts            # Accessible inline validation, query prefill, mailto + Copy Draft
│       └── interactions.ts     # Popover navbar, 3D tilt, tabs, filters, bundle builder & FAQ toggle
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
- [`docs/SECURITY.md`](docs/SECURITY.md) — Confidentiality, privacy, and regulatory boundaries
- [`docs/tree_structure.md`](docs/tree_structure.md) — Annotated repository map
- [`docs/KNOWN_ISSUES.md`](docs/KNOWN_ISSUES.md) — Open placeholders and known limitations
- [`docs/tasks.md`](docs/tasks.md) & [`docs/todo.md`](docs/todo.md) — Milestones and pre-launch checklist

## License

Proprietary — **All Rights Reserved**. See [LICENSE](LICENSE) for full terms.

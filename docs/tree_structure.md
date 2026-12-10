# APR Audit — Codebase Tree Structure
**File:** `docs/tree_structure.md`  
**Status:** Active | **Version:** 2.1.0  
**Repository:** [harshjsh01/apraudit](https://github.com/harshjsh01/apraudit)

---

## Overview

```text
apraudit-website/
├── .editorconfig              # Universal editor formatting (2-space indent, UTF-8, LF)
├── .gitattributes             # Enforces LF line endings in Git across OSes
├── .gitignore                 # Ignores node_modules/, dist/, .vercel/, OS artifacts
├── .prettierrc                # Prettier config (2-space indent, 100-col width, LF)
├── AGENTS.md                  # AI agent guide, conventions, and workflows
├── LICENSE                    # Proprietary All-Rights-Reserved client license
├── README.md                  # Human-facing overview, Vite commands, and doc index
├── package.json               # Vite, TypeScript, Three.js, @vercel/functions, nodemailer, flag-icons
├── package-lock.json          # Locked npm dependency graph
├── tsconfig.json              # Strict TypeScript compiler options (src/, api/, vite.config.ts)
├── vite.config.ts             # Multi-page Rollup config (root: src/pages, outDir: dist/)
├── vercel.json                # Vercel route config and security headers
├── api/                       # Node.js Vercel Functions for automated form delivery
│   ├── _lib/
│   │   └── intakeMailer.ts    # GoDaddy SMTP / Resend transport, attachments & rate limits
│   ├── submit-requirement.ts  # POST /api/submit-requirement ([APR-REQ] tagged intake + metric())
│   ├── submit-enquiry.ts      # POST /api/submit-enquiry ([APR-ENQ] tagged enquiry + metric())
│   └── register-firm.ts       # POST /api/register-firm ([APR-FIRM] multipart + <= 4 MB deck)
├── public/
│   ├── favicon.svg            # Navy/gold APR SVG favicon
│   ├── robots.txt             # Search crawler directives and sitemap pointer
│   └── sitemap.xml            # XML sitemap for all 6 pages on https://apraudit.in/
├── src/
│   ├── main.ts                # Entrypoint (code-splits Three.js globeScene for #apr-bg-globe)
│   ├── vite-env.d.ts          # Vite client asset type declarations (.svg imports)
│   ├── pages/                 # 7 HTML page entrypoints (output flat into dist/)
│   │   ├── index.html         # Overview page with 3D Earth backdrop, A-P-R-Audit & partner link
│   │   ├── platform.html      # 4-step workflow, corporate/firm tabs & FAQ accordion
│   │   ├── jurisdictions.html # Regional filter, search & vector flags for 27+ jurisdictions
│   │   ├── services.html      # 7 service lines with multi-service bundle launcher
│   │   ├── requirements.html  # Structured corporate intake form, country flags & live summary
│   │   ├── firm-registration.html # International firm registration, vetting & <= 4 MB PPT/PDF upload
│   │   └── contact.html       # General enquiry form, Mumbai office & Legal/Privacy
│   ├── data/
│   │   ├── aprData.ts         # Strongly typed globe hubs and APR deadline copy
│   │   ├── countryFlags.ts    # 27 bundled 4:3 SVG flag imports + createCountryFlag() helper
│   │   └── earthDots.ts       # Natural Earth 110m dot-matrix dataset (15,896 land + 4,416 coast)
│   ├── styles/
│   │   └── main.css           # Shared Light/Dark design system, halos, @view-transition & nav
│   ├── three/
│   │   └── globeScene.ts      # Three.js full-page WebGL Earth, arcs, signals, pins & pause toggle
│   └── ui/
│       ├── forms.ts           # Accessible validation, query prefill, flags, mailto + Copy Draft
│       └── interactions.ts    # Theme toggle, popover nav, 3D tilt, tabs, filters & FAQ toggle
└── docs/
    ├── API_SPEC.md            # Serverless form API spec, env vars, subject tags & metrics
    ├── DEPLOYMENT.md          # Vercel hosting, GoDaddy DNS & email setup guide
    ├── KNOWN_ISSUES.md        # Placeholders, technical debt, and known UX limitations
    ├── PRD.md                 # Functional and non-functional requirements
    ├── SECURITY.md            # Confidentiality, privacy, and regulatory boundaries
    ├── SYSTEM_ARCHITECTURE.md # Vite + TypeScript + Three.js MPA architecture
    ├── USER_JOURNEY.md       # Corporate and audit firm user flows
    ├── context.md             # Domain context, stack summary, and current status
    ├── product.md             # Business model, personas, services, and roadmap
    ├── tasks.md               # Milestone and task breakdown
    ├── todo.md                # Immediate pre-launch and Phase 2 action items
    └── tree_structure.md      # This file — repository map
```

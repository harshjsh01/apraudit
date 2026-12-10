# APR Audit — Codebase Tree Structure
**File:** `docs/tree_structure.md`  
**Status:** Active | **Version:** 1.0.0  
**Repository:** [harshjsh01/apraudit](https://github.com/harshjsh01/apraudit)

---

## Overview

```text
apraudit-website/
├── .editorconfig              # Universal editor formatting (2-space indent, UTF-8, LF)
├── .gitattributes             # Enforces LF line endings in Git across OSes
├── .prettierrc                # Prettier config (2-space indent, 100-col width, LF)
├── AGENTS.md                  # AI agent guide, conventions, and workflows
├── LICENSE                    # Proprietary All-Rights-Reserved client license
├── README.md                  # Human-facing overview, local run steps, and doc index
├── favicon.svg                # Navy/gold APR SVG favicon
├── index.html                 # Main landing page + general enquiry form + legal section
├── requirements.html          # Structured multi-select requirement intake form
├── robots.txt                 # Search crawler directives and sitemap pointer
├── sitemap.xml                # XML sitemap for https://apraudit.in/
├── style.css                  # Shared responsive stylesheet and design tokens
├── vercel.json                # Vercel static hosting and security header config
└── docs/
    ├── DEPLOYMENT.md          # Vercel hosting, GoDaddy DNS & email setup guide
    ├── KNOWN_ISSUES.md        # Placeholders, technical debt, and known UX limitations
    ├── PRD.md                 # Functional and non-functional requirements
    ├── SECURITY.md            # Confidentiality, privacy, and regulatory boundaries
    ├── SYSTEM_ARCHITECTURE.md # Static architecture, CSS tokens, form flow, SEO setup
    ├── USER_JOURNEY.md        # Corporate and audit firm user flows
    ├── context.md             # Domain context, stack summary, and current status
    ├── product.md             # Business model, personas, services, and roadmap
    ├── tasks.md               # Milestone and task breakdown
    ├── todo.md                # Immediate pre-launch and Phase 2 action items
    └── tree_structure.md      # This file — repository map
```

---

## File-by-File Ownership Guide

### Root Website Files
- `index.html` — Primary landing page (`#top`, `#about`, `#platform`, `#jurisdictions`, `#services`, `#faq`, `#contact`, `#legal`, footer) plus inline `#yr` year script and `#enquiry` `mailto:` validator/handler.
- `requirements.html` — Dedicated requirement submission page (`#req` form: 8 services, 28 jurisdiction checkboxes, entity fields, contact fields, `#consent` checkbox) plus inline `#yr` script and `#req` `mailto:` handler.
- `style.css` — Single shared stylesheet used by both `index.html` and `requirements.html`. Holds `:root` color tokens, typography, header/hero/grid/card/step/FAQ/form/chip/notice/footer rules, and responsive media queries (`900px`, `760px`, `620px`).
- `vercel.json` — Vercel deployment config preserving `.html` paths and setting `X-Content-Type-Options`, `X-Frame-Options`, and `Referrer-Policy` headers.
- `favicon.svg` — `64x64` vector icon (`#0f2a43` rounded rectangle with `#e0b565` Georgia `APR` text).
- `robots.txt` — Allows all user agents and references `https://apraudit.in/sitemap.xml`.
- `sitemap.xml` — Lists `https://apraudit.in/` and `https://apraudit.in/requirements.html`.

### Documentation & Governance Files
- `.editorconfig`, `.gitattributes`, `.prettierrc` — Enforce 2-space indentation, UTF-8 encoding, and consistent LF line endings across editors and Git.
- `AGENTS.md` — First-read instructions for AI coding agents and contributors.
- `README.md` — Project overview, structure, local HTTP server instructions, and pre-launch checklist.
- `LICENSE` — Proprietary license protecting client ownership.
- `docs/*` — Modular specification, architecture, security, and tracking files (keep in sync on any code or copy change).

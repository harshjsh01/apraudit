# APR Audit Website

Static business website for **APR Audit** (`apraudit.in`) — a platform connecting Indian corporates with international audit and advisory firms for the audited financial statements required for the Reserve Bank of India (RBI) Annual Performance Report (APR) under India's overseas investment framework.

## Project Structure

```text
.
├── AGENTS.md           # Master AI agent guide, conventions, and workflows
├── app.js              # Interactive 3D globe, tabs, filters, validation, and mailto draft helper
├── index.html          # Main landing page (3D hero, platform tabs, jurisdictions, services, FAQ, enquiry, legal)
├── requirements.html   # Detailed requirement intake form for corporates and investors
├── style.css           # Shared stylesheet (responsive layout, typography, navy/gold theme)
├── favicon.svg         # SVG brand icon
├── robots.txt          # Search engine crawler rules and sitemap reference
├── sitemap.xml         # XML sitemap for apraudit.in
├── vercel.json         # Vercel deployment & security headers config
├── LICENSE             # Proprietary / All Rights Reserved license
├── README.md           # Project documentation
└── docs/               # Modular product, architecture, security, and task documentation
    ├── DEPLOYMENT.md
    ├── context.md
    ├── product.md
    ├── PRD.md
    ├── USER_JOURNEY.md
    ├── SYSTEM_ARCHITECTURE.md
    ├── SECURITY.md
    ├── tree_structure.md
    ├── KNOWN_ISSUES.md
    ├── tasks.md
    └── todo.md
```

## Features & Pages

- **Zero-dependency static site**: Pure HTML5, CSS3, and minimal vanilla JavaScript (`mailto:` form composition and dynamic copyright year). No build step or backend server required.
- **Main Page (`index.html`)**:
  - **Hero & Brand Meaning (`#about`)**: Explains **A**dvising, **P**rocessing accounts, **R**eporting, and **Audit** matching.
  - **Platform Workflow (`#platform`)**: 4-step process and value propositions for both Indian corporates and international audit firms.
  - **Jurisdictions (`#jurisdictions`)**: 27 featured overseas investment jurisdictions (plus custom jurisdictions).
  - **Services (`#services`)**: APR audit & reporting, tax filing, valuation, local VAT filing, secretarial services, directorship services, and advisory.
  - **FAQ (`#faq`)**: Native `<details>`/`<summary>` accordion covering APR rules, deadlines, audited accounts, and onboarding.
  - **General Enquiries (`#contact`)**: Validated form that composes an email to `contact@apraudit.in` via the visitor's mail client.
  - **Disclaimer & Privacy (`#legal`)**: General information disclaimer and enquiry-only privacy notice.
- **Requirement Form (`requirements.html`)**:
  - Structured multi-select intake for services needed, target jurisdictions, foreign entity details (name, financial year end, deadline, count, scope), Indian investor contact details, and consent confirmation before launching a pre-filled `mailto:contact@apraudit.in` draft.

## Running Locally

Because this is a static site, any local HTTP server can serve it from the repository root:

### Using Python

```bash
python -m http.server 8080
```

Then open `http://localhost:8080/` in your browser.

### Using Node.js

```bash
npx serve -l 8080 .
```

## Pre-Launch Checklist

Before deploying to production (`https://apraudit.in/`):

- Replace `[Legal entity name and registration details to be inserted here]` in the footer of `index.html` and `requirements.html` with the registered entity details.
- Verify `contact@apraudit.in` mail routing is active (or integrate a form backend if server-side submissions are needed later).
- Confirm `robots.txt` and `sitemap.xml` URLs match the final production domain.

## Documentation

AI coding agents and contributors should start with [`AGENTS.md`](AGENTS.md) and consult the modular specification files in [`docs/`](docs/):

- [`AGENTS.md`](AGENTS.md) — Master AI guide, design tokens, and edit workflows
- [`docs/context.md`](docs/context.md) — Domain background (RBI APR / FEMA OI 2022) and project snapshot
- [`docs/product.md`](docs/product.md) & [`docs/PRD.md`](docs/PRD.md) — Product model, personas, and requirements
- [`docs/USER_JOURNEY.md`](docs/USER_JOURNEY.md) — Corporate and audit firm user flows
- [`docs/SYSTEM_ARCHITECTURE.md`](docs/SYSTEM_ARCHITECTURE.md) — Static architecture, CSS system, form flow, and SEO setup
- [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) — Vercel hosting, GoDaddy DNS, and email setup guide
- [`docs/SECURITY.md`](docs/SECURITY.md) — Confidentiality, privacy, and regulatory boundaries
- [`docs/tree_structure.md`](docs/tree_structure.md) — Annotated repository map
- [`docs/KNOWN_ISSUES.md`](docs/KNOWN_ISSUES.md) — Open placeholders and known limitations
- [`docs/tasks.md`](docs/tasks.md) & [`docs/todo.md`](docs/todo.md) — Milestones and pre-launch checklist

## License

Proprietary — **All Rights Reserved**. See [LICENSE](LICENSE) for full terms.

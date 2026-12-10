# APR Audit — Security, Privacy & Regulatory Boundaries
**File:** `docs/SECURITY.md`  
**Status:** Active | **Version:** 1.0.0  
**Repository:** [harshjsh01/apraudit](https://github.com/harshjsh01/apraudit)

---

## 1. Repository & Intellectual Property Security
- **Private Repository & Proprietary License:** `harshjsh01/apraudit` is private and governed by `LICENSE` (**All Rights Reserved**). Code, copy, and branding belong exclusively to APR Audit and its client.
- **No Secrets in Codebase:** As a static site, there are zero API keys, credentials, or `.env` secrets in the repository. Future Phase 2 backend secrets must never be committed and must use environment variables with `.gitignore` protection.

---

## 2. Client Data & Confidentiality Guardrails
- **No Confidential Financial Uploads:** Both `src/pages/contact.html` (`#enquiry`) and `src/pages/requirements.html` (`#req`) explicitly instruct visitors **not** to include confidential financial information or statutory financial statements in their initial message.
- **Server-Side Input Hardening (`api/_lib/intakeMailer.ts`):** All POST payloads are re-validated server-side; control breaks (`\r`, `\n`, `\0`) are stripped from subjects/headers; user strings are HTML-escaped inside email templates; offscreen honeypot fields (`website`) filter automated spam silently.
- **Consent Enforcement:** `src/pages/requirements.html` enforces explicit consent (`#consent` checkbox) client-side and server-side before accepting the submission.
- **Zero Hardcoded Secrets:** Mail credentials (`SMTP_PASS` / `RESEND_API_KEY`) must only live in Vercel Environment Variables (`Secret`) or gitignored `.env.local` — never committed to Git.

---

## 3. Privacy & Data Minimization (`index.html#legal`)
- **Minimal Collection:** Only details voluntarily submitted by the visitor via email or forms are collected.
- **Purpose Limitation:** Used strictly to respond to the visitor's enquiry or requirement.
- **No Sale of Personal Data:** Explicitly committed in `#legal`: *"We do not sell personal information."*
- **Deletion Requests:** Visitors can request deletion of their submitted details by writing to `contact@apraudit.in`.
- **Zero Tracking:** Currently no third-party cookies, ad pixels, or analytics trackers are loaded.

---

## 4. Regulatory & Legal Disclaimer Guardrails
- **Not a CA or Audit Firm:** APR Audit processes audits on behalf of participating international audit and advisory firms; it does not issue audit opinions itself.
- **Not Legal/Tax Advice:** Website copy is general informational material and does not establish a professional relationship.
- **Jurisdiction Availability:** Coverage depends on the availability of a participating firm in the requested jurisdiction.

---

## 5. Planned Phase 2 Security Checklist (Before Backend Launch)
- Enforce HTTPS / HSTS and strict Content Security Policy (CSP) headers (moving inline `<script>` blocks into external JS files).
- Add server-side input validation, rate limiting, and anti-spam protection on form endpoints.
- Encrypt stored intake records at rest and restrict access via authenticated role-based permissions.

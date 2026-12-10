# APR Audit — Serverless Form Intake API Specification
**File:** `docs/API_SPEC.md`  
**Status:** Active | **Version:** 1.0.0  
**Repository:** [harshjsh01/apraudit](https://github.com/harshjsh01/apraudit)

---

## 1. Overview

Form submissions on `apraudit.in` are handled by Node.js Vercel Functions under `api/` on Fluid Compute (`export async function POST(request: Request)`), with a graceful client-side `mailto:` + clipboard fallback if server mail credentials (`SMTP_PASS` or `RESEND_API_KEY`) are unset or unreachable.

| Endpoint | Page | Purpose |
| :--- | :--- | :--- |
| `POST /api/submit-requirement` | `src/pages/requirements.html` | Validates structured requirement intake, generates `APR-YYYY-RXXXXX`, builds labeled HTML email, delivers to `contact@apraudit.in`. |
| `POST /api/submit-enquiry` | `src/pages/contact.html` | Validates general enquiries, generates `APR-YYYY-EXXXXX`, builds labeled HTML email, delivers to `contact@apraudit.in`. |

---

## 2. Mail Transport & Environment Variables

Configured via [`api/_lib/intakeMailer.ts`](../api/_lib/intakeMailer.ts):
1. **Resend HTTPS API (when `RESEND_API_KEY` is set):** Uses `fetch('https://api.resend.com/emails')`.
2. **GoDaddy SMTP via `nodemailer` (when `SMTP_PASS` is set):** Connects to `SMTP_HOST` (default `smtpout.secureserver.net`) on `SMTP_PORT` (default `465`, SSL/TLS) authenticating as `SMTP_USER` (default `contact@apraudit.in`).
3. **Fallback (`503 Service Unavailable`):** When neither secret env var is set, returns `{ ok: false, configured: false, referenceId, subject, text }` so the UI presents **Copy email draft** and **Open email app** without dropping the lead.

### Vercel Secret / Config Environment Variables
- `SMTP_PASS` (**Secret**) — GoDaddy Professional Email password or App Password for `contact@apraudit.in`
- `SMTP_USER` *(optional config, defaults to `contact@apraudit.in`)*
- `SMTP_HOST` *(optional config, defaults to `smtpout.secureserver.net`)*
- `SMTP_PORT` *(optional config, defaults to `465`)*
- `RESEND_API_KEY` *(optional Secret if using Resend instead of SMTP)*
- `MAIL_TO` *(optional config, defaults to `contact@apraudit.in`)*
- `MAIL_FROM` *(optional config, defaults to `APR Audit Website <contact@apraudit.in>`)*

---

## 3. Subject Tagging, 5-Category Segmentation & Inbox Rules

Every delivered email includes standardized subject prefixes, HTML summary tables, `Reply-To` pointing to the visitor's email, informational headers (`X-APR-Type`, `X-APR-Category`, `X-APR-Ref`, `X-APR-Jurisdictions`, `X-APR-Services` / `X-APR-Role`), and one or more of the **5 team segment tags**:

| Segment Tag | Mapped Requirement Services (`requirements.html`) | General Enquiry Keywords (`contact.html`) |
| :--- | :--- | :--- |
| **`[Auditing]`** | `APR audit and reporting` | `audit`, `auditing` |
| **`[Accounting]`** | `Tax filing`, `Local VAT filing` | `accounting`, `accounts`, `tax`, `vat`, `gst`, `bookkeeping` |
| **`[Secretarial]`** | `Secretarial services`, `Directorship services` | `secretarial`, `director`, `directorship`, `roc`, `filing`, `compliance` |
| **`[Advisory]`** | `Advisory`, `Valuation` | `advisory`, `valuation`, `fema`, `rbi`, `odi` |
| **`[Others]`** | `Other` (or default fallback) | Any message not matching the categories above |

- **Requirement Subject Format:**  
  `[APR-REQ] [Auditing] [Accounting] [Singapore, UAE] Acme India Pvt Ltd (APR-2026-R4K9M)`
- **Enquiry Subject Format:**  
  `[APR-ENQ] [Advisory] [Audit Firm] [UK] Rahul Sharma — Global Audit LLP (APR-2026-E7B2X)`

### Recommended GoDaddy Webmail Filter Rules
Create one rule per folder matching **Subject contains**:
- `[Auditing]` → **`Auditing`**
- `[Accounting]` → **`Accounting`**
- `[Secretarial]` → **`Secretarial`**
- `[Advisory]` → **`Advisory`**
- `[Others]` → **`Others`**

---

## 4. Security, Validation Boundaries & Observability
- **Matching Client + Server Boundaries:** `src/ui/forms.ts`, `api/submit-requirement.ts`, and `api/submit-enquiry.ts` enforce matching limits: calendar `type="date"` inputs (`fye` 2020–2035, `due` 2025–2035 with `due >= fye`), `entityCount` positive integer (`>= 1` with no upper cap), phone `^\+?[0-9\s\-()]{7,20}$`, contact name `2–100` letters, company `2–150` chars, and detail/message `<= 2,000` chars (min `10` chars when non-empty in `#detail`).
- **Sanitization:** Control breaks (`\r`, `\n`, `\0`) are stripped from subjects/headers and all user text is HTML-escaped inside email templates.
- **Anti-Spam Honeypot:** Hidden offscreen `website` input (`tabindex="-1"`, `aria-hidden="true"`); bots filling it receive a silent `200 OK` without dispatching email.
- **Vercel Custom Metrics (`@vercel/functions`):** Both routes emit `intake.submission` (tagged with `kind`, `outcome`) and `intake.delivery_duration_ms` (tagged with `kind`, `transport`).

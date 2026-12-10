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

## 3. Subject Tagging, Headers & Inbox Organization

Every delivered email includes standardized subject prefixes, HTML summary tables, `Reply-To` pointing to the visitor's email, and informational headers (`X-APR-Type`, `X-APR-Ref`, `X-APR-Jurisdictions`, `X-APR-Services` / `X-APR-Role`):

- **Requirement Subject Format:**  
  `[APR-REQ] [Singapore, UAE] [APR Audit] Acme India Pvt Ltd (APR-2026-R4K9M)`
- **Enquiry Subject Format:**  
  `[APR-ENQ] [Audit Firm] [UK] Rahul Sharma — Global Audit LLP (APR-2026-E7B2X)`

### Recommended GoDaddy Webmail Filter Rules
- Subject contains `[APR-REQ]` -> Move to folder **`01 - New Requirements`**
- Subject contains `[APR-ENQ]` -> Move to folder **`02 - General Enquiries`**

---

## 4. Security & Observability
- **Validation & Sanitization:** Required fields and email syntax are re-validated server-side; control characters (`\r`, `\n`, `\0`) are stripped from subjects/headers; all user text is HTML-escaped before insertion into the email body.
- **Anti-Spam Honeypot:** Hidden offscreen `website` input (`tabindex="-1"`, `aria-hidden="true"`); bots filling it receive a silent `200 OK` without dispatching email.
- **Vercel Custom Metrics (`@vercel/functions`):** Both routes emit `intake.submission` (tagged with `kind`, `outcome`) and `intake.delivery_duration_ms` (tagged with `kind`, `transport`).

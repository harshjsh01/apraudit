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
| `POST /api/register-firm` | `src/pages/firm-registration.html` | Parses `multipart/form-data`, validates firm registration fields + optional `<= 4 MB` profile upload (`.pdf`, `.ppt`, `.pptx`, `.doc`, `.docx`) or profile link, generates `APR-YYYY-FXXXXX`, delivers `[APR-FIRM]` email with attachment to `contact@apraudit.in`. |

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
| **`[Secretarial]`** | `Secretarial services`, `Directorship services` | `secretarial`, `director`, `directorship`, `roc`, `compliance`, `annual/statutory/roc filing` |
| **`[Advisory]`** | `Advisory`, `Valuation` | `advisory`, `valuation`, `fema`, `rbi`, `odi` |
| **`[Others]`** | `Other` (or default fallback) | Any message not matching the categories above |

Whenever **2 or more** categories apply, `[Multi-Service]` is automatically prepended before the category tags so combined requests can be routed to a dedicated folder first.

- **Firm Registration Subject Format (`[APR-FIRM]`):**  
  `[APR-FIRM] [Mauritius] [Multi-Service] [Auditing] [Advisory] Apex Associates (APR-2026-F8C1D)`
- **Single-Category Subject Format:**  
  `[APR-REQ] [Auditing] [Singapore, UAE] Acme India Pvt Ltd (APR-2026-R4K9M)`
- **Multi-Category Subject Format:**  
  `[APR-REQ] [Multi-Service] [Auditing] [Accounting] [Singapore, UAE] Acme India Pvt Ltd (APR-2026-R4K9M)`
- **Enquiry Subject Format:**  
  `[APR-ENQ] [Advisory] [Audit Firm] [UK] Rahul Sharma — Global Audit LLP (APR-2026-E7B2X)`

### Recommended GoDaddy Webmail Filter Rules (Top-to-Bottom Priority)
Create one rule per folder matching **Subject contains**:
1. `[APR-FIRM]` → **`Firm Registrations`** *(must be Rule #1 so international firm partner applications go straight to their dedicated queue)*
2. `[Multi-Service]` → **`Multi-Service`** *(must be above individual services so combined corporate requests land here)*
3. `[Auditing]` → **`Auditing`**
4. `[Accounting]` → **`Accounting`**
5. `[Secretarial]` → **`Secretarial`**
6. `[Advisory]` → **`Advisory`**
7. `[Others]` → **`Others`**

---

## 4. Security, Rate Limiting, Validation Boundaries & Observability
- **Cross-Invocation Rate Limiting (`@vercel/functions` Runtime Cache):** `checkSubmissionRateLimit()` enforces **5 submissions per 10 minutes per IP** and **3 submissions per 10 minutes per email address** (hashed SHA-256 keys, `600s` TTL), returning `HTTP 429` with `Retry-After` before invoking SMTP/Resend.
- **Origin & Bot Guards:** `isAllowedOrigin()` rejects third-party browser `POST` origins (`HTTP 403`); offscreen honeypot `website` and fast-bot timing check (`startedAt < 1,200ms`) silently drop automated submissions without dispatching mail.
- **Matching Client + Server Boundaries:** `src/ui/forms.ts`, `api/submit-requirement.ts`, and `api/submit-enquiry.ts` enforce matching limits: calendar `type="date"` inputs (`fye` 2020–2035, `due` 2025–2035 with `due >= fye`), `entityCount` positive integer (`>= 1` with no upper cap), phone `^\+?[0-9\s\-()]{7,20}$`, contact name `2–100` letters, company `2–150` chars, and detail/message `<= 2,000` chars (min `10` chars when non-empty in `#detail`).
- **Sanitization:** Control breaks (`\r`, `\n`, `\0`) are stripped from subjects/headers and all user text is HTML-escaped inside email templates.
- **Vercel Custom Metrics (`@vercel/functions`):** Both routes emit `intake.submission` (tagged with `kind`, `outcome`: `sent`, `validation_error`, `spam_blocked`, `origin_blocked`, `rate_limited`, `unconfigured`, `error`) and `intake.delivery_duration_ms` (tagged with `kind`, `transport`).

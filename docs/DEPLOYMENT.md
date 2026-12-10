# APR Audit — Vercel Deployment, GoDaddy DNS & Email Setup
**File:** `docs/DEPLOYMENT.md`  
**Status:** Active | **Repository:** [harshjsh01/apraudit](https://github.com/harshjsh01/apraudit)

---

## 1. Hosting on Vercel (Static Site)

APR Audit is a pure static HTML/CSS/SVG project deployed from `harshjsh01/apraudit` (`main` branch).

### Configuration (`vercel.json`)
- `cleanUrls: false` and `trailingSlash: false` preserve exact `.html` paths (`requirements.html`) matching `sitemap.xml` and `<link rel="canonical">`.
- Security headers applied to all routes:
  - `X-Content-Type-Options: nosniff`
  - `X-Frame-Options: DENY`
  - `Referrer-Policy: strict-origin-when-cross-origin`

### Vercel Dashboard Setup
1. Log in to **Vercel** with the `harshjsh01` GitHub account.
2. Click **Add New → Project** and import the private repo `harshjsh01/apraudit`.
3. Leave **Framework Preset** as **Other**, **Build Command** empty, and **Output Directory** as `.` (repo root).
4. Deploy.
5. In **Project → Settings → Domains**, add `apraudit.in` and `www.apraudit.in` (recommended: redirect `www.apraudit.in` → `apraudit.in` so canonical URLs match `https://apraudit.in/`).

---

## 2. Connecting the GoDaddy Domain Without Breaking Email

> **IMPORTANT:** Keep your **GoDaddy Nameservers** as-is. Do **NOT** switch nameservers to Vercel if your email (`contact@apraudit.in`) is managed in GoDaddy, unless you manually re-create every `MX`, `TXT` (SPF/DKIM/DMARC), and `CNAME` (autodiscover) record in Vercel DNS.

Instead, in **GoDaddy → DNS Management** for `apraudit.in`, update **only the web records** that Vercel gives you:
1. **Apex (`@`) `A` Record:** Point `@` to the exact IPv4 address shown in Vercel's Domains panel (commonly `76.76.21.21`, verify the exact value Vercel displays). Remove any conflicting GoDaddy parking `A` record for `@`.
2. **`www` `CNAME` Record:** Point `www` to the exact CNAME target Vercel displays (commonly `cname.vercel-dns.com`, verify in Vercel).
3. **Leave all email DNS records untouched:** Do not delete existing `MX`, `TXT` (`v=spf1 ...`), `CNAME` (`autodiscover`, `selector1._domainkey`, etc.) records used by GoDaddy Email or Zoho Mail.

---

## 3. Email Setup Notes (`contact@apraudit.in`)

- **Using GoDaddy Email (Professional Email / Microsoft 365):**
  - Keep GoDaddy's auto-configured `MX`, `SPF`, and `DKIM` records.
  - Create or alias `contact@apraudit.in` (and verify the inbox receives mail).
  - Supports IMAP/SMTP/Outlook/mobile mail apps out of the box.
- **Using Zoho Mail (if switching or adding free mailboxes later):**
  - Zoho Forever Free supports **1 custom domain**, **up to 5 users**, **5 GB/user**, webmail + Zoho Mail app only (**no IMAP/POP/SMTP on the free tier**).
  - Requires replacing GoDaddy's `MX` and `SPF` records with Zoho's (`mx.zoho.in` / region-specific records) and adding Zoho's verification `TXT` + `DKIM` records.
  - Note: Do **not** mix two different mail providers' `MX` records for `@` at the same time — pick either GoDaddy Email or Zoho Mail for `@apraudit.in`.

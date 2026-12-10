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

### Vercel Project Details (Provisioned)
- **Team:** `Y dix` (`team_pzufrvx6D5E3so0bCx3UwwBo`)
- **Project Name / ID:** `apraudit` (`prj_4XyFlr2x1EEI24fCdxRUoAYHcnzW`)
- **Git Integration:** `harshjsh01/apraudit` (`main` branch auto-deploys to production)
- **Live Vercel URL:** `https://apraudit.vercel.app`
- **Attached Custom Domains:** `apraudit.in` (primary) and `www.apraudit.in` (`308` redirect → `apraudit.in`)

---

## 2. Connecting the GoDaddy Domain Without Breaking Email

> **IMPORTANT:** Keep your **GoDaddy Nameservers** active once switched from registry defaults. Do **NOT** switch nameservers to Vercel if your email (`contact@apraudit.in`) is managed in GoDaddy, unless you manually re-create every `MX`, `TXT` (SPF/DKIM/DMARC), and `CNAME` (autodiscover) record in Vercel DNS.

### Current DNS Note
When checked via Vercel (`get_domain_config`), `apraudit.in` showed nameservers `ns1.registry.in`–`ns4.registry.in` with no `A` or `CNAME` records yet. Ensure GoDaddy's nameservers are active for `apraudit.in` in your GoDaddy domain settings so GoDaddy DNS records take effect.

In **GoDaddy → DNS Management** for `apraudit.in`, add/update **only the web records** assigned by Vercel for this project:
1. **Apex (`@`) `A` Record:** Point `@` to `216.198.79.1` (Vercel Rank 1 project IPv4; Rank 2 fallback is `76.76.21.21`). Remove any conflicting GoDaddy parking `A` record for `@`.
2. **`www` `CNAME` Record:** Point `www` to `b536d7f4a38a495e.vercel-dns-017.com` (Vercel Rank 1 project CNAME; fallback `cname.vercel-dns.com`).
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

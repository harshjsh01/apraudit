# APR Audit — Vercel Deployment, GoDaddy DNS & Email Setup
**File:** `docs/DEPLOYMENT.md`  
**Status:** Active (Live Production) | **Repository:** [harshjsh01/apraudit](https://github.com/harshjsh01/apraudit)

---

## 1. Hosting on Vercel (Vite Production Build)

APR Audit is built as a **Vite 6 + TypeScript + Three.js Multi-Page App** deployed automatically from `harshjsh01/apraudit` (`main` branch).

### Build & Routing Configuration (`vercel.json` & Vercel Project Settings)
- **Framework Preset:** `vite` (`buildCommand: "npm run build"`, `outputDirectory: "dist"`)
- `cleanUrls: false` and `trailingSlash: false` preserve exact `.html` paths matching `public/sitemap.xml` and `<link rel="canonical">`.
- Security headers applied to all routes:
  - `X-Content-Type-Options: nosniff`
  - `X-Frame-Options: DENY`
  - `Referrer-Policy: strict-origin-when-cross-origin`

### Vercel Project Details (Live)
- **Team:** `Y dix` (`team_pzufrvx6D5E3so0bCx3UwwBo`)
- **Project Name / ID:** `apraudit` (`prj_4XyFlr2x1EEI24fCdxRUoAYHcnzW`)
- **Git Integration:** `harshjsh01/apraudit` (`main` branch auto-deploys to production)
- **Live Domains:** `https://apraudit.in/` (primary) and `https://www.apraudit.in/` (`308` redirect → `apraudit.in`), both verified on Vercel (`misconfigured: false`, SSL active).

---

## 2. GoDaddy Nameservers & DNS Configuration (Configured & Verified)

> **CRITICAL RULE:** Keep **GoDaddy Nameservers** (`NS67.DOMAINCONTROL.COM`, `NS68.DOMAINCONTROL.COM`) active. Do **NOT** switch nameservers to Vercel, because `contact@apraudit.in` is hosted through GoDaddy Email DNS records.

### Verified DNS Records in GoDaddy for `apraudit.in`
- **Web Hosting (Vercel):**
  - `A` (`@`) → `216.198.79.1` (TTL 600s)
  - `CNAME` (`www`) → `b536d7f4a38a495e.vercel-dns-017.com.`
- **GoDaddy Email (`contact@apraudit.in`):**
  - `MX` (`@`, Priority 0) → `smtp.secureserver.net.`
  - `MX` (`@`, Priority 10) → `mailstore1.secureserver.net.`
  - `TXT` (`@`) → `v=spf1 include:secureserver.net -all`
  - `CNAME` (`email`) → `email.secureserver.net.`
  - Existing `_dmarc` and `_domainconnect` records preserved.

---

## 3. Email Operations & Team Inbox Organization (`contact@apraudit.in`)

- **Current Mailbox:** GoDaddy **Professional Email Pro Light** (`contact@apraudit.in`, IMAP/SMTP/Webmail enabled).
- **Recommended Inbox Organization (for Phase 2 Automated Forms):**
  - Pair a Vercel serverless form endpoint with structured subject tags (`[APR-REQ]` / `[APR-ENQ]`, jurisdiction tags, primary service tags, and Reference IDs `APR-YYYY-XXXX`).
  - Add GoDaddy Webmail filter rules matching Subject tags (`[APR-REQ]`, `[APR-ENQ]`, region tags) to auto-route submissions into team triage folders (`01 - New Requirements`, `02 - General Enquiries`, regional queues).
- **Comparison Note (Zoho Mail Forever Free):** Zoho Free allows up to 5 users/5 GB each on webmail + Zoho app (**no IMAP/POP/SMTP**). Because `contact@apraudit.in` is already active on GoDaddy Pro Light with full IMAP/SMTP support, staying on GoDaddy avoids mailbox migration downtime.

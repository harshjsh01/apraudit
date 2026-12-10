# APR Audit — Product Documentation
**File:** `docs/product.md`  
**Status:** Active | **Version:** 1.0.0  
**Repository:** [harshjsh01/apraudit](https://github.com/harshjsh01/apraudit)

> **Audit matching and advisory platform for Indian overseas investment reporting (RBI APR).**

---

## Table of Contents
1. [Executive Summary](#1-executive-summary)
2. [Problem Statement & Market Need](#2-problem-statement--market-need)
3. [Value Proposition (A-P-R-Audit)](#3-value-proposition-a-p-r-audit)
4. [Target Users & Personas](#4-target-users--personas)
5. [Supported Jurisdictions & Services](#5-supported-jurisdictions--services)
6. [Current Feature Catalogue (Phase 1)](#6-current-feature-catalogue-phase-1)
7. [Platform Operating Model](#7-platform-operating-model)
8. [Compliance, Disclaimers & Privacy](#8-compliance-disclaimers--privacy)
9. [Future Roadmap (Phase 2+)](#9-future-roadmap-phase-2)

---

## 1. Executive Summary
**APR Audit** is a specialized B2B platform based in Mumbai, India (`apraudit.in`) that bridges Indian resident investors (companies, LLPs, and individuals with overseas direct investment) and international audit and advisory firms across major global investment hubs.

Under India's **Foreign Exchange Management (Overseas Investment) Regulations, 2022**, resident investors must submit an Annual Performance Report (APR) for each foreign entity via their Authorised Dealer (AD) bank, anchored on audited financial statements of that foreign entity. APR Audit provides a single point of contact to scope the engagement, match a qualified local/international firm, process the audit on the firm's behalf, and support the corporate with related cross-border filings.

---

## 2. Problem Statement & Market Need
Indian groups operating foreign subsidiaries and joint ventures face recurring friction during annual RBI APR cycles:
- **Fragmented Vendor Discovery:** Finding qualified auditors across multiple countries (e.g., UAE, USA, UK, Singapore, Mauritius, Germany) is slow and inconsistent.
- **APR Readiness Gaps:** Foreign entity accounts often need preparation/reconciliation so they align with Indian APR reporting requirements and AD bank expectations.
- **Tight Annual Deadlines:** APR filings are generally due by **31 December** each year (for foreign entity accounting years ending on or before the preceding 31 March, or 31 December of the following year where the foreign entity's year ends on 31 December).
- **Adjacent Compliance Needs:** Foreign entities rarely need only an audit — they typically require local corporate tax returns, VAT/GST filings, valuations, company secretarial filings, and resident directorship services.

---

## 3. Value Proposition (A-P-R-Audit)
1. **A — Advising:** Guidance on overseas investment reporting rules, timelines, and audit information requirements.
2. **P — Processing accounts:** Getting foreign entity financial records into audit-ready shape consistent with APR requirements.
3. **R — Reporting:** Supporting preparation of the Annual Performance Report for filing through the Authorised Dealer bank.
4. **Audit — Audit matching:** Connecting corporates to international audit and advisory firms in the target jurisdiction, while processing scoping, information requests, and workflow coordination on the audit firm's behalf.

---

## 4. Target Users & Personas

### Persona 1: Indian Corporate / Investor (CFO, Finance Controller, CS, Compliance Lead)
- **Profile:** Indian companies, LLPs, and resident investors with one or more overseas subsidiaries or JVs.
- **Needs:** Single point of contact across multiple countries, clarity on whether/how audited financials are needed, reliable turnaround before the 31 December APR deadline, and bundled local compliance services.
- **Primary Entry Points:** Main landing page (`index.html`), `#enquiry` quick contact form, and dedicated multi-field intake (`requirements.html`).

### Persona 2: International Audit or Advisory Firm (Partner / Practice Lead)
- **Profile:** Qualified accounting, audit, and advisory firms active in overseas jurisdictions where Indian corporates invest.
- **Needs:** Qualified inbound audit engagements for Indian-owned foreign entities without the overhead of client intake, scoping, and initial account processing.
- **Primary Entry Point:** `#platform` ("For audit firms" card) and `#enquiry` form (`"Audit or advisory firm"` role selector).

---

## 5. Supported Jurisdictions & Services

### 5.1 Featured Jurisdictions (27 + Custom)
Australia, Belgium, Brazil, Canada, China, France, Germany, Hong Kong, Indonesia, Ireland, Korea, Malaysia, Mauritius, Netherlands, New Zealand, Norway, Philippines, Saudi Arabia, Singapore, Spain, Sri Lanka, Sweden, Switzerland, UAE, UK, USA, Vietnam — plus **Other** jurisdictions on request.

### 5.2 Service Lines (7 Core + Other)
1. **APR audit and reporting** — Audited financial statements of the foreign entity processed through an international audit firm, plus APR filing support.
2. **Tax filing** — Foreign entity income tax and corporate tax filings coordinated with local firms.
3. **Valuation** — Valuation reports for overseas investments, share issues, transfers, and restructurings.
4. **Local VAT filing** — VAT, GST, and indirect tax registrations and returns in the foreign jurisdiction.
5. **Secretarial services** — Company secretarial support, statutory registers, annual filings, and registered office.
6. **Directorship services** — Local resident director appointments where required by the foreign jurisdiction.
7. **Advisory** — Reporting readiness, overseas investment structures, and compliance under overseas investment regulations.
*(Plus `Other` selectable in `requirements.html`.)*

---

## 6. Current Feature Catalogue (Phase 1)
- **Responsive Brand Landing Page (`index.html`):** Sticky header, hero banner, A-P-R-Audit breakdown, 4-step workflow, jurisdiction chip directory, service grid, interactive `<details>` FAQ accordion, and legal disclosures.
- **Dedicated Requirement Intake (`requirements.html`):** Multi-checkbox selection for services and jurisdictions, foreign entity parameters (`entity`, `fye`, `due`, `n`, `detail`), corporate contact details (`company`, `cname`, `desig`, `phone`, `email`), mandatory consent checkbox, and formatted `mailto:` draft generation.
- **General Enquiry Form (`index.html#contact`):** Quick enquiry form with role selector (`Corporate or investor`, `Audit or advisory firm`, `Other`) and country `<datalist>` autocomplete.

---

## 7. Platform Operating Model
1. Corporate submits entity details, jurisdiction(s), year-end, and timeline.
2. APR Audit matches a qualified, active international audit/advisory firm in that jurisdiction.
3. APR Audit handles scoping, information requests, and audit processing on the firm's behalf.
4. The independent participating audit firm issues the audit report and opinion.
5. APR Audit supports the corporate's APR filing via its Authorised Dealer bank.

---

## 8. Compliance, Disclaimers & Privacy
- **General Information Only:** Website content is informational, not legal, tax, or professional advice, and does not create a professional relationship.
- **Independent Audit Opinions:** Participating international audit firms are independent of APR Audit and solely responsible for their audit opinions and reports.
- **Minimal Data Collection:** Only user-submitted details sent via email or the contact/requirement forms are collected, solely to respond to enquiries, with no sale of personal data and deletion available via `contact@apraudit.in`.

---

## 9. Future Roadmap (Phase 2+)
- **Phase 1.5 (Pre-Launch):** Insert official legal entity name and registration details; deploy to production domain `https://apraudit.in/`.
- **Phase 2 (Backend Intake & Notifications):** Replace `mailto:` links with a server-side form API, confirmation emails, and internal CRM/lead routing.
- **Phase 3 (Audit Matching Portal):** Authenticated workspace for Indian corporates and partner audit firms to exchange trial balances, PBC checklists, scoping status, and APR tracking.

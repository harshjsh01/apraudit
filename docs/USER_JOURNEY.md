# APR Audit — User Journeys
**File:** `docs/USER_JOURNEY.md`  
**Status:** Active | **Version:** 1.0.0  
**Repository:** [harshjsh01/apraudit](https://github.com/harshjsh01/apraudit)

---

## 1. Journey A: Indian Corporate Submitting an Audit / Compliance Requirement

```text
[Lands on index.html]
        │
        ├─► Reads Hero & A-P-R-Audit cards (#about)
        ├─► Reviews 4-step workflow & "For corporates" (#platform)
        ├─► Checks target country chips (#jurisdictions) & services (#services)
        ├─► Expands relevant regulatory questions (#faq)
        │
        ▼
[Clicks "Submit requirement" / "Submit your requirement"]
        │
        ▼
[Loads requirements.html]
        │
        ├─► Selects Services needed (checkboxes: svc)
        ├─► Selects Jurisdictions (checkboxes: jur)
        ├─► Enters foreign entity details (entity, fye, due, n, detail)
        ├─► Enters Indian investor & contact details (company, cname, desig, phone, email)
        ├─► Checks consent box (#consent)
        │
        ▼
[Clicks "Submit requirement"]
        │
        ├── Validation fails ──► alert() prompts user to fix missing fields / consent
        │
        └── Validation passes ─► Opens default mail client (`mailto:contact@apraudit.in`)
                                 with structured REQUIREMENT + CONTACT summary
```

---

## 2. Journey B: International Audit / Advisory Firm Onboarding Interest

```text
[Lands on index.html]
        │
        ├─► Reads "For audit firms" & Platform Notice (#platform)
        ├─► Reads FAQ: "I am an audit firm. How do I join?" (#faq)
        │
        ▼
[Scrolls to General Enquiries (#contact)]
        │
        ├─► Enters Name & Organisation
        ├─► Selects "I am a: Audit or advisory firm"
        ├─► Enters primary jurisdiction (with country <datalist> assist)
        ├─► Enters Email & coverage details
        │
        ▼
[Clicks "Send enquiry"]
        │
        ├── Validation fails ──► alert() asks for name + valid email
        │
        └── Validation passes ─► Opens `mailto:contact@apraudit.in` with
                                 Subject: "Enquiry from apraudit.in"
```

---

## 3. Journey C: Quick General Enquiry (Corporate or Other Visitor)
1. Visitor lands on `index.html` and navigates via sticky header anchors (`#about`, `#platform`, `#jurisdictions`, `#services`, `#faq`) or scrolls to `#contact`.
2. Visitor reads `#legal` (Disclaimer and Privacy) if verifying regulatory boundaries or data handling.
3. Visitor submits `#enquiry` or clicks `mailto:contact@apraudit.in` directly in the contact card or footer.
4. Expected response SLA stated on site: **within two working days**.

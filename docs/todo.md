# APR Audit — Actionable To-Do List
**File:** `docs/todo.md`  
**Status:** Active | **Repository:** [harshjsh01/apraudit](https://github.com/harshjsh01/apraudit)

---

## Immediate Pre-Launch Items (Before Going Live on `apraudit.in`)
- [ ] Obtain legal entity name and registration details from the client and replace `[Legal entity name and registration details to be inserted here]` in both `index.html` and `requirements.html`.
- [ ] Confirm `contact@apraudit.in` email account is active in GoDaddy (or Zoho) and tested end-to-end.
- [x] Update `og:url` in `requirements.html` to `https://apraudit.in/requirements.html`.
- [ ] Import `harshjsh01/apraudit` into Vercel, attach `apraudit.in` & `www.apraudit.in`, and update only GoDaddy `@` `A` and `www` `CNAME` records (preserving GoDaddy `MX`/`SPF`/`DKIM` email records). See [`docs/DEPLOYMENT.md`](DEPLOYMENT.md).

## Next Engineering Improvements (Phase 2)
- [ ] Decide on backend form delivery approach (e.g., serverless API route + SMTP/Resend/Zoho or managed form endpoint) so visitors without a desktop mail client can submit seamlessly.
- [ ] Replace `alert()` validation messages with accessible inline error summaries.
- [ ] Extract inline scripts into `app.js` (or `main.js`) to support strict CSP headers.
- [ ] Add a responsive mobile navigation menu if visitors need section links on screens `<= 760px`.

import { createCountryFlag } from '../data/countryFlags';

type FormControl = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

interface ApiResult {
  ok?: boolean;
  configured?: boolean;
  referenceId?: string;
  subject?: string;
  text?: string;
  error?: string;
}

const MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

function formatCalendarDate(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) return iso.trim();
  const year = Number(match[1]);
  const monthIdx = Number(match[2]) - 1;
  const day = Number(match[3]);
  const month = MONTHS_SHORT[monthIdx];
  return month ? `${day} ${month} ${year}` : iso.trim();
}

export function initForms(prefersMotion: () => boolean): void {
  const formLoadedAt = Date.now();
  const announcer = document.createElement('div');
  announcer.setAttribute('aria-live', 'polite');
  announcer.classList.add('visually-hidden');
  document.body.append(announcer);

  let announceTimer: number | undefined;
  let announcedField: FormControl | null = null;

  const linkError = (el: FormControl, shown: boolean) => {
    const errorId = el.dataset.error;
    if (!errorId) return;
    const ids = (el.getAttribute('aria-describedby') || '')
      .split(/\s+/)
      .filter((id) => id && id !== errorId);
    if (shown) ids.push(errorId);
    if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
    else el.removeAttribute('aria-describedby');
  };

  const announceError = (el: FormControl) => {
    const errorId = el.dataset.error;
    const error = errorId ? document.getElementById(errorId) : null;
    if (!error) return;
    const labelText = el.labels?.[0]?.textContent?.trim();
    const prefix = labelText ? `${labelText}: ` : '';
    window.clearTimeout(announceTimer);
    announcer.textContent = '';
    announcedField = el;
    announceTimer = window.setTimeout(() => {
      announcer.textContent = prefix + (error.textContent?.trim() || '');
    }, 350);
  };

  const bindCharCounter = (field: HTMLTextAreaElement, counterId: string, maxLen = 2000) => {
    const counter = document.getElementById(counterId);
    if (!counter) return;
    const update = () => {
      counter.textContent = `${field.value.length.toLocaleString('en-US')} / ${maxLen.toLocaleString('en-US')}`;
    };
    field.addEventListener('input', update);
    update();
  };

  const isFieldValid = (el: FormControl): boolean => {
    if (el instanceof HTMLInputElement && el.type === 'checkbox') {
      return !el.required || el.checked;
    }

    if (el.validity.badInput) {
      return false;
    }

    const trimmed = el.value.trim();

    if (el.required && trimmed.length === 0) {
      return false;
    }

    if (!el.required && trimmed.length === 0) {
      return el.validity.customError ? false : true;
    }

    if (el instanceof HTMLInputElement && el.type === 'email') {
      return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed) && el.checkValidity();
    }

    if (el instanceof HTMLInputElement && (el.id === 'cname' || el.id === 'name')) {
      return /^[\p{L}\p{M} .'-]{2,100}$/u.test(trimmed);
    }

    if (el instanceof HTMLInputElement && el.id === 'n') {
      return /^[1-9]\d*$/.test(trimmed) && el.checkValidity();
    }

    if (el instanceof HTMLInputElement && el.type === 'tel') {
      return (
        /^\+?[0-9\s\-()]{7,20}$/.test(trimmed) &&
        (trimmed.match(/\d/g)?.length ?? 0) >= 7
      );
    }

    if (el instanceof HTMLTextAreaElement && el.id === 'detail' && trimmed.length < 10) {
      return false;
    }

    const minLengthAttr = el.getAttribute('minlength');
    if (minLengthAttr && trimmed.length < Number(minLengthAttr)) {
      return false;
    }

    return el.checkValidity();
  };

  document.querySelectorAll<HTMLButtonElement>('.date-picker-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.dataset.dateTarget;
      const input = targetId ? (document.getElementById(targetId) as HTMLInputElement | null) : null;
      if (!input) return;
      input.focus();
      if (typeof input.showPicker === 'function') {
        try {
          input.showPicker();
        } catch {
          // Focus fallback when showPicker is blocked by gesture/frame rules
        }
      }
    });
  });

  const syncFieldState = (el: FormControl, announce = false, forceShow = false): boolean => {
    const valid = isFieldValid(el);
    const interacted =
      forceShow || el.matches(':user-invalid') || el.dataset.touched === 'true';

    if (!valid && interacted) {
      el.setAttribute('aria-invalid', 'true');
      el.classList.add('user-invalid-fallback');
      el.closest('.field')?.classList.add('has-error');
      linkError(el, true);
      if (announce) announceError(el);
      return false;
    }

    el.setAttribute('aria-invalid', 'false');
    el.classList.remove('user-invalid-fallback');
    el.closest('.field')?.classList.remove('has-error');
    linkError(el, false);
    if (announcedField === el) {
      window.clearTimeout(announceTimer);
      announcer.textContent = '';
    }
    return valid;
  };

  document.querySelectorAll<FormControl>('form input, form select, form textarea').forEach((el) => {
    el.setAttribute('aria-invalid', 'false');
  });

  document.addEventListener(
    'blur',
    (e) => {
      const target = e.target as HTMLElement | null;
      if (target?.matches('form input, form select, form textarea')) {
        const ctrl = target as FormControl;
        ctrl.dataset.touched = 'true';
        syncFieldState(ctrl, true);
      }
    },
    true
  );

  document.addEventListener('input', (e) => {
    const target = e.target as HTMLElement | null;
    if (target?.matches('form input, form textarea')) {
      const ctrl = target as FormControl;
      if (ctrl.id !== 'due') ctrl.setCustomValidity('');
      syncFieldState(ctrl, false);
    }
  });

  document.addEventListener(
    'change',
    (e) => {
      const target = e.target as HTMLElement | null;
      if (target?.matches('form input[type="checkbox"], form input[type="date"], form select')) {
        const ctrl = target as FormControl;
        ctrl.dataset.touched = 'true';
        syncFieldState(ctrl, true);
      }
    },
    true
  );

  const showDeliveredStatus = (
    container: HTMLElement | null,
    headingText: string,
    detailText: string,
    referenceId?: string
  ) => {
    if (!container) return;
    container.hidden = false;
    container.classList.remove('is-error');
    container.innerHTML = '';

    const title = document.createElement('strong');
    title.style.display = 'block';
    title.style.marginBottom = '4px';
    title.textContent = referenceId ? `${headingText} (${referenceId})` : headingText;

    const msg = document.createElement('p');
    msg.style.margin = '0';
    msg.textContent = detailText;

    container.append(title, msg);
    container.scrollIntoView({ behavior: prefersMotion() ? 'smooth' : 'auto', block: 'nearest' });
  };

  const showErrorStatus = (container: HTMLElement | null, errorMessage: string) => {
    if (!container) return;
    container.hidden = false;
    container.classList.add('is-error');
    container.innerHTML = '';

    const msg = document.createElement('p');
    msg.style.margin = '0';
    msg.textContent = errorMessage;

    container.append(msg);
    container.scrollIntoView({ behavior: prefersMotion() ? 'smooth' : 'auto', block: 'nearest' });
  };

  const showDraftStatus = (
    container: HTMLElement | null,
    notice: string,
    subject: string,
    body: string
  ) => {
    if (!container) return;
    container.hidden = false;
    container.classList.remove('is-error');
    container.innerHTML = '';

    const msg = document.createElement('p');
    msg.style.margin = '0';
    msg.textContent = notice;

    const mailtoUrl = `mailto:contact@apraudit.in?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;

    const actions = document.createElement('div');
    actions.className = 'actions';

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'btn navy';
    copyBtn.textContent = 'Copy email draft';
    copyBtn.addEventListener('click', async () => {
      const fullText = `To: contact@apraudit.in\nSubject: ${subject}\n\n${body}`;
      try {
        await navigator.clipboard.writeText(fullText);
        copyBtn.textContent = 'Copied to clipboard';
      } catch {
        copyBtn.textContent = 'Copy manually from mail app';
      }
    });

    const mailLink = document.createElement('a');
    mailLink.href = mailtoUrl;
    mailLink.className = 'btn subtle';
    mailLink.textContent = 'Open email app';

    actions.append(copyBtn, mailLink);
    container.append(msg, actions);
    container.scrollIntoView({ behavior: prefersMotion() ? 'smooth' : 'auto', block: 'nearest' });
  };

  const setSubmitting = (
    btn: HTMLButtonElement | null,
    busy: boolean,
    busyLabel: string,
    idleLabel: string
  ) => {
    if (!btn) return;
    btn.disabled = busy;
    if (busy) {
      btn.setAttribute('aria-busy', 'true');
      btn.textContent = busyLabel;
    } else {
      btn.removeAttribute('aria-busy');
      btn.textContent = idleLabel;
    }
  };

  // General Enquiry Form (contact.html#enquiry)
  const enquiryForm = document.getElementById('enquiry') as HTMLFormElement | null;
  if (enquiryForm) {
    const statusBox = document.getElementById('enquiry-status');
    const submitBtn = enquiryForm.querySelector<HTMLButtonElement>('button[type="submit"]');
    const nameInput = enquiryForm.elements.namedItem('name') as HTMLInputElement;
    const orgInput = enquiryForm.elements.namedItem('org') as HTMLInputElement;
    const roleSelect = enquiryForm.elements.namedItem('role') as HTMLSelectElement;
    const countryInput = enquiryForm.elements.namedItem('country') as HTMLInputElement;
    const emailInput = enquiryForm.elements.namedItem('email') as HTMLInputElement;
    const msgInput = enquiryForm.elements.namedItem('msg') as HTMLTextAreaElement;
    const honeypotInput = enquiryForm.elements.namedItem('website') as HTMLInputElement | null;

    bindCharCounter(msgInput, 'msg-count', 2000);

    enquiryForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fieldsToCheck: FormControl[] = [nameInput, orgInput, countryInput, emailInput, msgInput];
      const firstBad = fieldsToCheck.find((f) => !syncFieldState(f, false, true));

      if (firstBad) {
        fieldsToCheck.forEach((f) => syncFieldState(f, false, true));
        firstBad.focus();
        announceError(firstBad);
        return;
      }

      const fallbackSubject = `[APR-ENQ] [Others] ${nameInput.value.trim()}${
        orgInput.value.trim() ? ` — ${orgInput.value.trim()}` : ''
      }`;
      const fallbackBody =
        `Name: ${nameInput.value.trim()}\n` +
        `Organisation: ${orgInput.value.trim()}\n` +
        `I am a: ${roleSelect.value}\n` +
        `Country of foreign entity: ${countryInput.value.trim()}\n` +
        `Email: ${emailInput.value.trim()}\n\n` +
        `${msgInput.value.trim()}`;

      setSubmitting(submitBtn, true, 'Sending enquiry…', 'Send enquiry');

      try {
        const res = await fetch('/api/submit-enquiry', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: nameInput.value.trim(),
            org: orgInput.value.trim(),
            role: roleSelect.value,
            country: countryInput.value.trim(),
            email: emailInput.value.trim(),
            msg: msgInput.value.trim(),
            website: honeypotInput?.value || '',
            startedAt: formLoadedAt,
          }),
        });

        const data = (await res.json().catch(() => ({}))) as ApiResult;

        if (res.ok && data.ok) {
          showDeliveredStatus(
            statusBox,
            'Enquiry received',
            'Your message has been delivered directly to contact@apraudit.in. Our team targets a response within two working days.',
            data.referenceId
          );
          enquiryForm.reset();
          msgInput.dispatchEvent(new Event('input'));
          return;
        }

        if ((res.status === 400 || res.status === 429 || res.status === 403) && data.error) {
          showErrorStatus(statusBox, data.error);
          return;
        }

        showDraftStatus(
          statusBox,
          'Direct server email delivery is unavailable here. Use "Copy email draft" or "Open email app" to send directly to contact@apraudit.in:',
          data.subject || fallbackSubject,
          data.text || fallbackBody
        );
      } catch {
        showDraftStatus(
          statusBox,
          'Could not reach the server right now. Copy the formatted draft below or open your email app to send to contact@apraudit.in:',
          fallbackSubject,
          fallbackBody
        );
      } finally {
        setSubmitting(submitBtn, false, 'Sending enquiry…', 'Send enquiry');
      }
    });
  }

  // Requirement Intake Form (requirements.html#req)
  const reqForm = document.getElementById('req') as HTMLFormElement | null;
  if (reqForm) {
    const submitBtn = reqForm.querySelector<HTMLButtonElement>('button[type="submit"]');
    const checkedValues = (name: string): string[] =>
      Array.from(reqForm.querySelectorAll<HTMLInputElement>(`input[name="${name}"]:checked`)).map(
        (x) => x.value
      );

    // Pre-select query-param services/countries
    const params = new URLSearchParams(window.location.search);
    const paramCountries = params.getAll('country').map((c) => c.toLowerCase());
    const paramServices = params.getAll('service').map((s) => s.toLowerCase());

    if (paramCountries.length) {
      for (const el of reqForm.querySelectorAll<HTMLInputElement>('input[name="jur"]')) {
        if (paramCountries.includes(el.value.toLowerCase())) {
          el.checked = true;
        }
      }
    }

    if (paramServices.length) {
      for (const el of reqForm.querySelectorAll<HTMLInputElement>('input[name="svc"]')) {
        if (paramServices.includes(el.value.toLowerCase())) {
          el.checked = true;
        }
      }
    }

    const reqJurSearch = document.getElementById('req-jur-search') as HTMLInputElement | null;
    const reqJurLabels = Array.from(reqForm.querySelectorAll<HTMLLabelElement>('#jur-checks label'));
    for (const lbl of reqJurLabels) {
      const input = lbl.querySelector<HTMLInputElement>('input[name="jur"]');
      const flag = input ? createCountryFlag(input.value) : null;
      if (input && flag) input.after(flag);
    }
    if (reqJurSearch && reqJurLabels.length) {
      reqJurSearch.addEventListener('input', () => {
        const q = reqJurSearch.value.trim().toLowerCase();
        for (const lbl of reqJurLabels) {
          const text = (lbl.textContent || '').trim().toLowerCase();
          const isChecked = Boolean(lbl.querySelector<HTMLInputElement>('input')?.checked);
          lbl.hidden = Boolean(q) && !text.includes(q) && !isChecked;
        }
      });
    }

    const entityInput = reqForm.elements.namedItem('entity') as HTMLInputElement;
    const fyeInput = reqForm.elements.namedItem('fye') as HTMLInputElement;
    const dueInput = reqForm.elements.namedItem('due') as HTMLInputElement;
    const countInput = reqForm.elements.namedItem('n') as HTMLInputElement;
    const detailInput = reqForm.elements.namedItem('detail') as HTMLTextAreaElement;
    const companyInput = reqForm.elements.namedItem('company') as HTMLInputElement;
    const cnameInput = reqForm.elements.namedItem('cname') as HTMLInputElement;
    const desigInput = reqForm.elements.namedItem('desig') as HTMLInputElement;
    const phoneInput = reqForm.elements.namedItem('phone') as HTMLInputElement;
    const emailInput = reqForm.elements.namedItem('email') as HTMLInputElement;
    const consentInput = document.getElementById('consent') as HTMLInputElement;
    const honeypotInput = reqForm.elements.namedItem('website') as HTMLInputElement | null;

    bindCharCounter(detailInput, 'detail-count', 2000);

    const syncDateBounds = () => {
      const fyeVal = fyeInput.value.trim();
      const dueVal = dueInput.value.trim();
      if (fyeVal && dueVal && dueVal < fyeVal) {
        dueInput.setCustomValidity('Deadline must be on or after the year end.');
      } else {
        dueInput.setCustomValidity('');
      }
    };

    fyeInput.addEventListener('input', () => {
      syncDateBounds();
      syncFieldState(dueInput, false);
    });
    fyeInput.addEventListener('change', () => {
      syncDateBounds();
      syncFieldState(dueInput, false);
    });
    dueInput.addEventListener('input', syncDateBounds);
    dueInput.addEventListener('change', syncDateBounds);

    const sumSvc = document.getElementById('summary-services');
    const sumJur = document.getElementById('summary-jurisdictions');
    const sumEntity = document.getElementById('summary-entity');
    const sumContact = document.getElementById('summary-contact');

    const syncSummary = () => {
      const svcs = checkedValues('svc');
      const jurs = checkedValues('jur');
      if (sumSvc) sumSvc.textContent = svcs.length ? svcs.join(', ') : 'None selected yet';
      if (sumJur) sumJur.textContent = jurs.length ? jurs.join(', ') : 'None selected yet';

      if (sumEntity) {
        const ent = entityInput.value.trim();
        const fye = fyeInput.value.trim();
        const due = dueInput.value.trim();
        const count = countInput.value.trim();
        const parts = [
          ent,
          count && `${count} ${Number(count) === 1 ? 'entity' : 'entities'}`,
          fye && `FYE: ${formatCalendarDate(fye)}`,
          due && `Due: ${formatCalendarDate(due)}`,
        ].filter(Boolean);
        sumEntity.textContent = parts.length ? parts.join(' • ') : 'Not entered yet';
      }

      if (sumContact) {
        const comp = companyInput.value.trim();
        const person = cnameInput.value.trim();
        const email = emailInput.value.trim();
        const parts = [comp, person, email].filter(Boolean);
        sumContact.textContent = parts.length ? parts.join(' • ') : 'Not entered yet';
      }
    };

    reqForm.addEventListener('input', syncSummary);
    reqForm.addEventListener('change', syncSummary);
    syncSummary();

    const svcFieldset = document.getElementById('svc-fieldset');
    const jurFieldset = document.getElementById('jur-fieldset');
    const svcError = document.getElementById('svc-error');
    const jurError = document.getElementById('jur-error');
    const statusBox = document.getElementById('req-status');

    const syncGroupErrors = () => {
      const hasSvc = checkedValues('svc').length > 0;
      const hasJur = checkedValues('jur').length > 0;
      svcFieldset?.classList.toggle('has-error', !hasSvc);
      if (svcError) svcError.style.display = hasSvc ? 'none' : 'block';
      jurFieldset?.classList.toggle('has-error', !hasJur);
      if (jurError) jurError.style.display = hasJur ? 'none' : 'block';
    };

    reqForm.addEventListener('change', (e) => {
      const target = e.target as HTMLInputElement | null;
      if (target?.name === 'svc' || target?.name === 'jur') {
        if (
          svcFieldset?.classList.contains('has-error') ||
          jurFieldset?.classList.contains('has-error')
        ) {
          syncGroupErrors();
        }
      }
    });

    reqForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      syncDateBounds();

      const svcs = checkedValues('svc');
      const jurs = checkedValues('jur');
      syncGroupErrors();

      const fieldsToCheck: FormControl[] = [
        entityInput,
        fyeInput,
        dueInput,
        countInput,
        detailInput,
        companyInput,
        cnameInput,
        desigInput,
        phoneInput,
        emailInput,
        consentInput,
      ];
      fieldsToCheck.forEach((f) => syncFieldState(f, false, true));

      if (!svcs.length) {
        reqForm.querySelector<HTMLInputElement>('input[name="svc"]')?.focus();
        announcer.textContent = 'Please select at least one service needed.';
        return;
      }

      if (!jurs.length) {
        reqForm.querySelector<HTMLInputElement>('input[name="jur"]')?.focus();
        announcer.textContent = 'Please select at least one jurisdiction.';
        return;
      }

      const firstBad = fieldsToCheck.find((f) => !isFieldValid(f));
      if (firstBad) {
        firstBad.focus();
        announceError(firstBad);
        return;
      }

      const fyeDisplay = formatCalendarDate(fyeInput.value.trim());
      const dueDisplay = formatCalendarDate(dueInput.value.trim());

      const fallbackSubject = `[APR-REQ] [${jurs.slice(0, 2).join(', ')}] ${companyInput.value.trim()}`;
      const fallbackBody =
        `REQUIREMENT\n` +
        `Services: ${svcs.join(', ')}\n` +
        `Jurisdictions: ${jurs.join(', ')}\n` +
        `Foreign entity: ${entityInput.value.trim()}\n` +
        `Year end: ${fyeDisplay}\n` +
        `Deadline: ${dueDisplay}\n` +
        `Number of entities: ${countInput.value.trim()}\n\n` +
        `Details:\n${detailInput.value.trim()}\n\n` +
        `CONTACT\n` +
        `Company: ${companyInput.value.trim()}\n` +
        `Name: ${cnameInput.value.trim()}\n` +
        `Designation: ${desigInput.value.trim()}\n` +
        `Phone: ${phoneInput.value.trim()}\n` +
        `Email: ${emailInput.value.trim()}`;

      setSubmitting(submitBtn, true, 'Submitting requirement…', 'Submit requirement');

      try {
        const res = await fetch('/api/submit-requirement', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            services: svcs,
            jurisdictions: jurs,
            entity: entityInput.value.trim(),
            fye: fyeInput.value.trim(),
            due: dueInput.value.trim(),
            entityCount: countInput.value.trim(),
            detail: detailInput.value.trim(),
            company: companyInput.value.trim(),
            contactName: cnameInput.value.trim(),
            designation: desigInput.value.trim(),
            phone: phoneInput.value.trim(),
            email: emailInput.value.trim(),
            consent: consentInput.checked,
            website: honeypotInput?.value || '',
            startedAt: formLoadedAt,
          }),
        });

        const data = (await res.json().catch(() => ({}))) as ApiResult;

        if (res.ok && data.ok) {
          showDeliveredStatus(
            statusBox,
            'Requirement submitted',
            'Your requirement has been delivered directly to our team at contact@apraudit.in. We aim to respond within two working days.',
            data.referenceId
          );
          reqForm.reset();
          detailInput.dispatchEvent(new Event('input'));
          syncDateBounds();
          syncSummary();
          return;
        }

        if ((res.status === 400 || res.status === 429 || res.status === 403) && data.error) {
          showErrorStatus(statusBox, data.error);
          return;
        }

        showDraftStatus(
          statusBox,
          'Direct server email delivery is unavailable right now. Use "Copy email draft" or "Open email app" to send your structured brief directly to contact@apraudit.in:',
          data.subject || fallbackSubject,
          data.text || fallbackBody
        );
      } catch {
        showDraftStatus(
          statusBox,
          'Could not reach the server right now. Use "Copy email draft" or "Open email app" to send directly to contact@apraudit.in:',
          fallbackSubject,
          fallbackBody
        );
      } finally {
        setSubmitting(submitBtn, false, 'Submitting requirement…', 'Submit requirement');
      }
    });
  }
}

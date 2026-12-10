import { createCountryFlag } from '../data/countryFlags';

type FormControl = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

export function initForms(prefersMotion: () => boolean): void {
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

  const isFieldValid = (el: FormControl): boolean => {
    if (el instanceof HTMLInputElement) {
      if (el.type === 'email') {
        return el.value.trim().length > 0 && /^\S+@\S+\.\S+$/.test(el.value.trim());
      }
      if (el.type === 'checkbox') {
        return !el.required || el.checked;
      }
    }
    return !el.required || el.value.trim().length > 0;
  };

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
      syncFieldState(target as FormControl, false);
    }
  });

  document.addEventListener(
    'change',
    (e) => {
      const target = e.target as HTMLElement | null;
      if (target?.matches('form input[type="checkbox"], form select')) {
        const ctrl = target as FormControl;
        ctrl.dataset.touched = 'true';
        syncFieldState(ctrl, true);
      }
    },
    true
  );

  const showDraftStatus = (
    container: HTMLElement | null,
    subject: string,
    body: string,
    mailtoUrl: string
  ) => {
    if (!container) return;
    container.hidden = false;
    container.innerHTML = '';

    const msg = document.createElement('p');
    msg.style.margin = '0';
    msg.textContent =
      'Your email app was opened with the draft ready for contact@apraudit.in. If your browser does not have a default mail app configured, copy the draft below and send it from webmail.';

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

    const retryLink = document.createElement('a');
    retryLink.href = mailtoUrl;
    retryLink.className = 'btn subtle';
    retryLink.textContent = 'Open mail app again';

    actions.append(copyBtn, retryLink);
    container.append(msg, actions);
    container.scrollIntoView({ behavior: prefersMotion() ? 'smooth' : 'auto', block: 'nearest' });
  };

  // General Enquiry Form (contact.html#enquiry)
  const enquiryForm = document.getElementById('enquiry') as HTMLFormElement | null;
  if (enquiryForm) {
    const statusBox = document.getElementById('enquiry-status');
    const nameInput = enquiryForm.elements.namedItem('name') as HTMLInputElement;
    const orgInput = enquiryForm.elements.namedItem('org') as HTMLInputElement;
    const roleSelect = enquiryForm.elements.namedItem('role') as HTMLSelectElement;
    const countryInput = enquiryForm.elements.namedItem('country') as HTMLInputElement;
    const emailInput = enquiryForm.elements.namedItem('email') as HTMLInputElement;
    const msgInput = enquiryForm.elements.namedItem('msg') as HTMLTextAreaElement;

    enquiryForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const nameValid = syncFieldState(nameInput, false, true);
      const emailValid = syncFieldState(emailInput, false, true);

      if (!nameValid || !emailValid) {
        const firstBad = !nameValid ? nameInput : emailInput;
        firstBad.focus();
        announceError(firstBad);
        return;
      }

      const subject = 'Enquiry from apraudit.in';
      const body =
        `Name: ${nameInput.value.trim()}\n` +
        `Organisation: ${orgInput.value.trim()}\n` +
        `I am a: ${roleSelect.value}\n` +
        `Country of foreign entity: ${countryInput.value.trim()}\n` +
        `Email: ${emailInput.value.trim()}\n\n` +
        `${msgInput.value.trim()}`;

      const mailtoUrl = `mailto:contact@apraudit.in?subject=${encodeURIComponent(
        subject
      )}&body=${encodeURIComponent(body)}`;

      showDraftStatus(statusBox, subject, body, mailtoUrl);
      window.location.href = mailtoUrl;
    });
  }

  // Requirement Intake Form (requirements.html#req)
  const reqForm = document.getElementById('req') as HTMLFormElement | null;
  if (reqForm) {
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
        const parts = [ent, fye && `FYE: ${fye}`, due && `Due: ${due}`].filter(Boolean);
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

    reqForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const svcs = checkedValues('svc');
      const jurs = checkedValues('jur');

      syncGroupErrors();
      const companyValid = syncFieldState(companyInput, false, true);
      const cnameValid = syncFieldState(cnameInput, false, true);
      const emailValid = syncFieldState(emailInput, false, true);
      const consentValid = syncFieldState(consentInput, false, true);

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

      if (!companyValid || !cnameValid || !emailValid || !consentValid) {
        const firstBad = !companyValid
          ? companyInput
          : !cnameValid
            ? cnameInput
            : !emailValid
              ? emailInput
              : consentInput;
        firstBad.focus();
        announceError(firstBad);
        return;
      }

      const subject = `Requirement from ${companyInput.value.trim()}`;
      const body =
        `REQUIREMENT\n` +
        `Services: ${svcs.join(', ')}\n` +
        `Jurisdictions: ${jurs.join(', ')}\n` +
        `Foreign entity: ${entityInput.value.trim()}\n` +
        `Year end: ${fyeInput.value.trim()}\n` +
        `Deadline: ${dueInput.value.trim()}\n` +
        `Number of entities: ${countInput.value.trim()}\n\n` +
        `Details:\n${detailInput.value.trim()}\n\n` +
        `CONTACT\n` +
        `Company: ${companyInput.value.trim()}\n` +
        `Name: ${cnameInput.value.trim()}\n` +
        `Designation: ${desigInput.value.trim()}\n` +
        `Phone: ${phoneInput.value.trim()}\n` +
        `Email: ${emailInput.value.trim()}`;

      const mailtoUrl = `mailto:contact@apraudit.in?subject=${encodeURIComponent(
        subject
      )}&body=${encodeURIComponent(body)}`;

      showDraftStatus(statusBox, subject, body, mailtoUrl);
      window.location.href = mailtoUrl;
    });
  }
}

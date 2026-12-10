import { metric } from '@vercel/functions';
import {
  buildHtmlEmailLayout,
  checkSubmissionRateLimit,
  createReferenceId,
  formatCalendarDate,
  formatCategoryBrackets,
  formatTagGroup,
  formatTimestampIST,
  isAllowedOrigin,
  isFastBotSubmission,
  isIsoDateInRange,
  isValidEmail,
  isValidPersonName,
  isValidPhone,
  resolveServiceCategories,
  sanitizeList,
  sanitizeMultiline,
  sanitizeSingleLine,
  sendIntakeEmail,
} from './_lib/intakeMailer.js';

export async function POST(request: Request): Promise<Response> {
  const startedAt = performance.now();
  let outcome = 'sent';
  let transportTag = 'none';

  try {
    if (!isAllowedOrigin(request)) {
      outcome = 'origin_blocked';
      return Response.json({ ok: false, error: 'Forbidden request origin.' }, { status: 403 });
    }

    let payload: Record<string, unknown>;
    try {
      payload = (await request.json()) as Record<string, unknown>;
    } catch {
      outcome = 'validation_error';
      return Response.json({ ok: false, error: 'Invalid request payload.' }, { status: 400 });
    }

    // Silent anti-spam traps (hidden honeypot field or superhuman < 1.2s auto-post)
    if (sanitizeSingleLine(payload.website, 120) || isFastBotSubmission(payload.startedAt)) {
      outcome = 'spam_blocked';
      return Response.json({ ok: true, referenceId: createReferenceId('requirement') });
    }

    const services = sanitizeList(payload.services, 12);
    const jurisdictions = sanitizeList(payload.jurisdictions, 35);
    const entity = sanitizeSingleLine(payload.entity, 200);
    const fye = sanitizeSingleLine(payload.fye, 20);
    const due = sanitizeSingleLine(payload.due, 20);
    const entityCount = sanitizeSingleLine(payload.entityCount, 12);
    const detail = sanitizeMultiline(payload.detail, 2000);
    const company = sanitizeSingleLine(payload.company, 150);
    const contactName = sanitizeSingleLine(payload.contactName, 100);
    const designation = sanitizeSingleLine(payload.designation, 100);
    const phone = sanitizeSingleLine(payload.phone, 20);
    const email = sanitizeSingleLine(payload.email, 254);
    const consent = payload.consent === true;

    if (
      !services.length ||
      !jurisdictions.length ||
      company.length < 2 ||
      !isValidPersonName(contactName) ||
      !isValidEmail(email) ||
      !consent
    ) {
      outcome = 'validation_error';
      return Response.json(
        {
          ok: false,
          error:
            'Please select at least one service and jurisdiction, provide company, contact name, valid email, and accept consent.',
        },
        { status: 400 }
      );
    }

    if (fye && !isIsoDateInRange(fye, 2020, 2035)) {
      outcome = 'validation_error';
      return Response.json(
        { ok: false, error: 'Please choose a valid financial year end date between 2020 and 2035.' },
        { status: 400 }
      );
    }

    if (due && (!isIsoDateInRange(due, 2025, 2035) || (fye && due < fye))) {
      outcome = 'validation_error';
      return Response.json(
        { ok: false, error: 'Deadline must be between 2025 and 2035 and on or after the year end.' },
        { status: 400 }
      );
    }

    if (entityCount) {
      if (!/^[1-9]\d*$/.test(entityCount)) {
        outcome = 'validation_error';
        return Response.json(
          { ok: false, error: 'Number of foreign entities must be a whole number of 1 or more.' },
          { status: 400 }
        );
      }
    }

    if (detail && detail.length < 10) {
      outcome = 'validation_error';
      return Response.json(
        { ok: false, error: 'Please enter at least 10 characters in requirement details or leave blank.' },
        { status: 400 }
      );
    }

    if (phone && !isValidPhone(phone)) {
      outcome = 'validation_error';
      return Response.json(
        { ok: false, error: 'Please enter a valid phone or WhatsApp number (7–20 digits).' },
        { status: 400 }
      );
    }

    const fyeDisplay = fye ? formatCalendarDate(fye) : 'Not provided';
    const dueDisplay = due ? formatCalendarDate(due) : 'Not provided';

    const rateLimit = await checkSubmissionRateLimit(request, email);
    if (!rateLimit.allowed) {
      outcome = 'rate_limited';
      return Response.json(
        {
          ok: false,
          error:
            'Too many submissions received in a short window. Please wait a few minutes or email contact@apraudit.in directly.',
        },
        {
          status: 429,
          headers: { 'Retry-After': String(rateLimit.retryAfterSeconds) },
        }
      );
    }

    const referenceId = createReferenceId('requirement');
    const submittedAt = formatTimestampIST();
    const countryLabel = formatTagGroup(jurisdictions, 2);
    const categories = resolveServiceCategories(services);
    const categoryTags = formatCategoryBrackets(categories);
    const subject = sanitizeSingleLine(
      `[APR-REQ] ${categoryTags} [${countryLabel}] ${company} (${referenceId})`,
      220
    );

    const text =
      `APR AUDIT — NEW REQUIREMENT INTAKE (${referenceId})\n` +
      `Categories: ${categories.join(', ')}\n` +
      `Received: ${submittedAt}\n\n` +
      `REQUIREMENT\n` +
      `Services: ${services.join(', ')}\n` +
      `Jurisdictions: ${jurisdictions.join(', ')}\n` +
      `Foreign entity: ${entity || 'Not provided'}\n` +
      `Financial year end: ${fyeDisplay}\n` +
      `Deadline: ${dueDisplay}\n` +
      `Number of entities: ${entityCount || 'Not provided'}\n\n` +
      `Details:\n${detail || 'Not provided'}\n\n` +
      `CONTACT\n` +
      `Company: ${company}\n` +
      `Contact person: ${contactName}\n` +
      `Designation: ${designation || 'Not provided'}\n` +
      `Phone / WhatsApp: ${phone || 'Not provided'}\n` +
      `Email (Reply-To): ${email}`;

    const html = buildHtmlEmailLayout({
      badge:
        categories.length > 1
          ? `Multi-Service Requirement — ${categories.join(' · ')}`
          : `New Requirement — ${categories[0]}`,
      title: `${company} — ${countryLabel}`,
      referenceId,
      submittedAt,
      tags: [...(categories.length > 1 ? ['Multi-Service'] : []), ...categories, ...services, ...jurisdictions],
      rows: [
        {
          label: 'Inbox Categories',
          value: categories.length > 1 ? `Multi-Service (${categories.join(', ')})` : categories[0],
        },
        { label: 'Services Needed', value: services.join(', ') },
        { label: 'Jurisdictions', value: jurisdictions.join(', ') },
        { label: 'Foreign Entity Name(s)', value: entity },
        { label: 'Financial Year End', value: fye ? fyeDisplay : '' },
        { label: 'Target Deadline', value: due ? dueDisplay : '' },
        { label: 'Number of Entities', value: entityCount },
        { label: 'Indian Company / Investor', value: company },
        { label: 'Contact Person', value: contactName },
        { label: 'Designation', value: designation },
        { label: 'Phone / WhatsApp', value: phone },
        { label: 'Email (Reply-To)', value: email },
      ],
      notesLabel: 'Requirement Details',
      notesBody: detail,
    });

    const result = await sendIntakeEmail({
      kind: 'requirement',
      referenceId,
      subject,
      replyTo: email,
      text,
      html,
      headers: {
        'X-APR-Type': 'requirement',
        'X-APR-Category': categories.join(', '),
        'X-APR-Ref': referenceId,
        'X-APR-Jurisdictions': sanitizeSingleLine(jurisdictions.join(', '), 200),
        'X-APR-Services': sanitizeSingleLine(services.join(', '), 200),
      },
    });

    if (result.transport) transportTag = result.transport;

    if (!result.delivered) {
      if (result.unconfigured) {
        outcome = 'unconfigured';
        return Response.json(
          {
            ok: false,
            configured: false,
            referenceId,
            subject,
            text,
            error: 'Direct mail delivery is not configured yet on the server.',
          },
          { status: 503 }
        );
      }

      outcome = 'error';
      console.error('Requirement email delivery failed:', result.error);
      return Response.json(
        {
          ok: false,
          referenceId,
          subject,
          text,
          error: 'Could not deliver automatically right now. Please use the email draft fallback below.',
        },
        { status: 502 }
      );
    }

    return Response.json({ ok: true, referenceId, subject });
  } catch (err) {
    outcome = 'error';
    console.error('Unexpected error in /api/submit-requirement:', err);
    return Response.json(
      { ok: false, error: 'Unexpected server error. Please use the email draft fallback.' },
      { status: 500 }
    );
  } finally {
    metric('intake.submission', 1, { kind: 'requirement', outcome });
    metric('intake.delivery_duration_ms', performance.now() - startedAt, {
      kind: 'requirement',
      transport: transportTag,
    });
  }
}

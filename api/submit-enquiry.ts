import { metric } from '@vercel/functions';
import {
  buildHtmlEmailLayout,
  checkSubmissionRateLimit,
  createReferenceId,
  formatCategoryBrackets,
  formatTimestampIST,
  isAllowedOrigin,
  isFastBotSubmission,
  isValidEmail,
  isValidPersonName,
  resolveEnquiryCategories,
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
      return Response.json({ ok: true, referenceId: createReferenceId('enquiry') });
    }

    const name = sanitizeSingleLine(payload.name, 100);
    const org = sanitizeSingleLine(payload.org, 150);
    const role = sanitizeSingleLine(payload.role, 80) || 'General';
    const country = sanitizeSingleLine(payload.country, 80);
    const email = sanitizeSingleLine(payload.email, 254);
    const msg = sanitizeMultiline(payload.msg, 2000);

    if (!isValidPersonName(name) || !isValidEmail(email)) {
      outcome = 'validation_error';
      return Response.json(
        { ok: false, error: 'Please provide your name (2–100 characters) and a valid email address.' },
        { status: 400 }
      );
    }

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

    const referenceId = createReferenceId('enquiry');
    const submittedAt = formatTimestampIST();
    const roleTag = role.toLowerCase().includes('audit')
      ? 'Audit Firm'
      : role.toLowerCase().includes('corporate')
        ? 'Corporate'
        : 'Enquiry';
    const categories = resolveEnquiryCategories(`${msg} ${role}`);
    const categoryTags = formatCategoryBrackets(categories);
    const countryPart = country ? ` [${country}]` : '';
    const senderPart = org ? `${name} — ${org}` : name;
    const subject = sanitizeSingleLine(
      `[APR-ENQ] ${categoryTags} [${roleTag}]${countryPart} ${senderPart} (${referenceId})`,
      220
    );

    const text =
      `APR AUDIT — NEW GENERAL ENQUIRY (${referenceId})\n` +
      `Categories: ${categories.join(', ')}\n` +
      `Received: ${submittedAt}\n\n` +
      `Name: ${name}\n` +
      `Organisation: ${org || 'Not provided'}\n` +
      `I am a: ${role}\n` +
      `Country of foreign entity: ${country || 'Not provided'}\n` +
      `Email (Reply-To): ${email}\n\n` +
      `Message:\n${msg || 'Not provided'}`;

    const html = buildHtmlEmailLayout({
      badge:
        categories.length > 1
          ? `Multi-Service Enquiry — ${categories.join(' · ')}`
          : `New General Enquiry — ${categories[0]}`,
      title: org ? `${name} (${org})` : name,
      referenceId,
      submittedAt,
      tags: [...(categories.length > 1 ? ['Multi-Service'] : []), ...categories, roleTag, ...(country ? [country] : [])],
      rows: [
        {
          label: 'Inbox Categories',
          value: categories.length > 1 ? `Multi-Service (${categories.join(', ')})` : categories[0],
        },
        { label: 'Name', value: name },
        { label: 'Organisation', value: org },
        { label: 'Enquiry Type', value: role },
        { label: 'Foreign Entity Country', value: country },
        { label: 'Email (Reply-To)', value: email },
      ],
      notesLabel: 'Enquiry Message',
      notesBody: msg,
    });

    const result = await sendIntakeEmail({
      kind: 'enquiry',
      referenceId,
      subject,
      replyTo: email,
      text,
      html,
      headers: {
        'X-APR-Type': 'enquiry',
        'X-APR-Category': categories.join(', '),
        'X-APR-Ref': referenceId,
        'X-APR-Role': roleTag,
        ...(country ? { 'X-APR-Jurisdictions': country } : {}),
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
      console.error('Enquiry email delivery failed:', result.error);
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
    console.error('Unexpected error in /api/submit-enquiry:', err);
    return Response.json(
      { ok: false, error: 'Unexpected server error. Please use the email draft fallback.' },
      { status: 500 }
    );
  } finally {
    metric('intake.submission', 1, { kind: 'enquiry', outcome });
    metric('intake.delivery_duration_ms', performance.now() - startedAt, {
      kind: 'enquiry',
      transport: transportTag,
    });
  }
}

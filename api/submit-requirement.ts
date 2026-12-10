import { metric } from '@vercel/functions';
import {
  buildHtmlEmailLayout,
  createReferenceId,
  formatCategoryBrackets,
  formatTagGroup,
  formatTimestampIST,
  isValidEmail,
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
    let payload: Record<string, unknown>;
    try {
      payload = (await request.json()) as Record<string, unknown>;
    } catch {
      outcome = 'validation_error';
      return Response.json({ ok: false, error: 'Invalid request payload.' }, { status: 400 });
    }

    // Silent anti-spam honeypot trap
    if (sanitizeSingleLine(payload.website, 120)) {
      outcome = 'spam_blocked';
      return Response.json({ ok: true, referenceId: createReferenceId('requirement') });
    }

    const services = sanitizeList(payload.services, 12);
    const jurisdictions = sanitizeList(payload.jurisdictions, 35);
    const entity = sanitizeSingleLine(payload.entity, 200);
    const fye = sanitizeSingleLine(payload.fye, 100);
    const due = sanitizeSingleLine(payload.due, 100);
    const entityCount = sanitizeSingleLine(payload.entityCount, 40);
    const detail = sanitizeMultiline(payload.detail, 5000);
    const company = sanitizeSingleLine(payload.company, 180);
    const contactName = sanitizeSingleLine(payload.contactName, 140);
    const designation = sanitizeSingleLine(payload.designation, 120);
    const phone = sanitizeSingleLine(payload.phone, 60);
    const email = sanitizeSingleLine(payload.email, 254);
    const consent = payload.consent === true;

    if (!services.length || !jurisdictions.length || !company || !contactName || !isValidEmail(email) || !consent) {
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
      `Financial year end: ${fye || 'Not provided'}\n` +
      `Deadline: ${due || 'Not provided'}\n` +
      `Number of entities: ${entityCount || 'Not provided'}\n\n` +
      `Details:\n${detail || 'Not provided'}\n\n` +
      `CONTACT\n` +
      `Company: ${company}\n` +
      `Contact person: ${contactName}\n` +
      `Designation: ${designation || 'Not provided'}\n` +
      `Phone / WhatsApp: ${phone || 'Not provided'}\n` +
      `Email (Reply-To): ${email}`;

    const html = buildHtmlEmailLayout({
      badge: `New Requirement — ${categories.join(' · ')}`,
      title: `${company} — ${countryLabel}`,
      referenceId,
      submittedAt,
      tags: [...categories, ...services, ...jurisdictions],
      rows: [
        { label: 'Inbox Categories', value: categories.join(', ') },
        { label: 'Services Needed', value: services.join(', ') },
        { label: 'Jurisdictions', value: jurisdictions.join(', ') },
        { label: 'Foreign Entity Name(s)', value: entity },
        { label: 'Financial Year End', value: fye },
        { label: 'Target Deadline', value: due },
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

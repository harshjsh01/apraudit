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
  isValidPhone,
  normalizeHttpUrl,
  resolveServiceCategories,
  sanitizeList,
  sanitizeMultiline,
  sanitizeSingleLine,
  sendIntakeEmail,
  type EmailAttachment,
} from './_lib/intakeMailer.js';

const MAX_FILE_BYTES = 4 * 1024 * 1024; // 4 MB raw (stays safely under Vercel's 4.5 MB limit)

const ALLOWED_EXTENSIONS: Readonly<Record<string, string>> = {
  '.pdf': 'application/pdf',
  '.ppt': 'application/vnd.ms-powerpoint',
  '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  '.doc': 'application/msword',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
};

function sanitizeFilename(name: string): { safeName: string; ext: string } {
  const base = name.replace(/^.*[\\/]/, '').replace(/[^A-Za-z0-9._\- ]+/g, '_').trim();
  const dotIdx = base.lastIndexOf('.');
  const ext = dotIdx >= 0 ? base.slice(dotIdx).toLowerCase() : '';
  return {
    safeName: (base || 'firm-profile').slice(0, 120),
    ext,
  };
}

export async function POST(request: Request): Promise<Response> {
  const startedAt = performance.now();
  let outcome = 'sent';
  let transportTag = 'none';

  try {
    if (!isAllowedOrigin(request)) {
      outcome = 'origin_blocked';
      return Response.json({ ok: false, error: 'Forbidden request origin.' }, { status: 403 });
    }

    let formData: FormData;
    try {
      formData = await request.formData();
    } catch {
      outcome = 'validation_error';
      return Response.json({ ok: false, error: 'Invalid form submission payload.' }, { status: 400 });
    }

    const hpValue = sanitizeSingleLine(formData.get('hp_company'), 120);
    const clientStartedRaw = formData.get('startedAt');
    const clientStarted =
      typeof clientStartedRaw === 'string' && clientStartedRaw.trim()
        ? Number(clientStartedRaw)
        : undefined;

    if (hpValue || isFastBotSubmission(clientStarted)) {
      outcome = 'spam_blocked';
      return Response.json({ ok: true, referenceId: createReferenceId('firm') });
    }

    const firmName = sanitizeSingleLine(formData.get('firmName'), 150);
    const country = sanitizeSingleLine(formData.get('country'), 80);
    const websiteRaw = sanitizeSingleLine(formData.get('website'), 200);
    const website = normalizeHttpUrl(websiteRaw, 200);
    const otherJurisdictions = sanitizeSingleLine(formData.get('otherJurisdictions'), 200);
    const experienceRaw = sanitizeSingleLine(formData.get('experienceYears'), 10);
    const teamSize = sanitizeSingleLine(formData.get('teamSize'), 60);
    const licensingBody = sanitizeSingleLine(formData.get('licensingBody'), 140);
    const services = sanitizeList(formData.getAll('firm_svc'), 12);
    const contactName = sanitizeSingleLine(formData.get('contactName'), 100);
    const designation = sanitizeSingleLine(formData.get('designation'), 100);
    const email = sanitizeSingleLine(formData.get('email'), 254);
    const phone = sanitizeSingleLine(formData.get('phone'), 20);
    const profileLinkRaw = sanitizeSingleLine(formData.get('profileLink'), 300);
    const profileLink = profileLinkRaw ? normalizeHttpUrl(profileLinkRaw, 300) : '';
    const notes = sanitizeMultiline(formData.get('notes'), 2000);
    const consent = formData.get('consent') === 'true' || formData.get('consent') === 'on';

    if (
      firmName.length < 2 ||
      country.length < 2 ||
      !website ||
      !services.length ||
      !isValidPersonName(contactName) ||
      !isValidEmail(email) ||
      !isValidPhone(phone) ||
      !consent
    ) {
      outcome = 'validation_error';
      return Response.json(
        {
          ok: false,
          error:
            'Please fill all mandatory fields marked with * (Firm name, Country, valid Website, Contact person, Email, Phone, at least 1 Service, and Consent).',
        },
        { status: 400 }
      );
    }

    if (experienceRaw && (!/^\d{1,3}$/.test(experienceRaw) || Number(experienceRaw) > 200)) {
      outcome = 'validation_error';
      return Response.json(
        { ok: false, error: 'Years of experience must be a whole number between 0 and 200.' },
        { status: 400 }
      );
    }

    if (profileLinkRaw && !profileLink) {
      outcome = 'validation_error';
      return Response.json(
        { ok: false, error: 'Please enter a valid shareable profile link (URL).' },
        { status: 400 }
      );
    }

    const attachments: EmailAttachment[] = [];
    let attachmentLabel = 'Not uploaded';
    const fileEntry = formData.get('profileFile');

    if (fileEntry && typeof fileEntry === 'object' && 'arrayBuffer' in fileEntry && fileEntry.size > 0) {
      if (fileEntry.size > MAX_FILE_BYTES) {
        outcome = 'validation_error';
        return Response.json(
          {
            ok: false,
            error:
              'Profile upload exceeds 4 MB. Please compress the file or paste a shareable Google Drive / OneDrive link instead.',
          },
          { status: 413 }
        );
      }

      const { safeName, ext } = sanitizeFilename(fileEntry.name || 'firm-profile');
      const allowedMime = ALLOWED_EXTENSIONS[ext];
      if (!allowedMime) {
        outcome = 'validation_error';
        return Response.json(
          { ok: false, error: 'Unsupported file type. Upload PDF, PPT, PPTX, DOC, or DOCX only.' },
          { status: 400 }
        );
      }

      const buffer = Buffer.from(await fileEntry.arrayBuffer());
      attachments.push({
        filename: safeName,
        content: buffer,
        contentType: allowedMime,
      });
      const sizeKb = Math.max(1, Math.round(fileEntry.size / 1024));
      const sizeDisplay =
        sizeKb >= 1024 ? `${(fileEntry.size / (1024 * 1024)).toFixed(2)} MB` : `${sizeKb} KB`;
      attachmentLabel = `${safeName} (${sizeDisplay}, attached)`;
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

    const referenceId = createReferenceId('firm');
    const submittedAt = formatTimestampIST();
    const categories = resolveServiceCategories(services);
    const categoryTags = formatCategoryBrackets(categories);
    const subject = sanitizeSingleLine(
      `[APR-FIRM] [${country}] ${categoryTags} ${firmName} (${referenceId})`,
      220
    );

    const text =
      `APR AUDIT — NEW FIRM REGISTRATION (${referenceId})\n` +
      `Folder Tag: [APR-FIRM]\n` +
      `Received: ${submittedAt}\n\n` +
      `FIRM DETAILS\n` +
      `Firm / Company: ${firmName}\n` +
      `Primary Country / Jurisdiction: ${country}\n` +
      `Additional Jurisdictions: ${otherJurisdictions || 'Not provided'}\n` +
      `Company Website: ${website}\n` +
      `Years of Experience: ${experienceRaw || 'Not provided'}\n` +
      `Firm Size: ${teamSize || 'Not provided'}\n` +
      `Licensing / Regulatory Body: ${licensingBody || 'Not provided'}\n` +
      `Services Provided: ${services.join(', ')}\n` +
      `Profile Attachment: ${attachmentLabel}\n` +
      `Profile Link: ${profileLink || 'Not provided'}\n\n` +
      `Notes:\n${notes || 'Not provided'}\n\n` +
      `CONTACT PERSON\n` +
      `Name: ${contactName}\n` +
      `Designation: ${designation || 'Not provided'}\n` +
      `Phone / Mobile: ${phone}\n` +
      `Email (Reply-To): ${email}`;

    const html = buildHtmlEmailLayout({
      badge: `New Firm Registration — ${country}`,
      title: `${firmName} (${country})`,
      referenceId,
      submittedAt,
      tags: ['Firm Registration', country, ...categories, ...services],
      rows: [
        { label: 'Inbox Folder Tag', value: 'Firm Registrations ([APR-FIRM])' },
        { label: 'Firm / Company Name', value: firmName },
        { label: 'Primary Country', value: country },
        { label: 'Other Jurisdictions', value: otherJurisdictions },
        { label: 'Company Website', value: website },
        { label: 'Services Provided', value: services.join(', ') },
        { label: 'Years of Experience', value: experienceRaw ? `${experienceRaw} years` : '' },
        { label: 'Team / Firm Size', value: teamSize },
        { label: 'Licensing / Regulatory Body', value: licensingBody },
        { label: 'Contact Person', value: contactName },
        { label: 'Designation', value: designation },
        { label: 'Phone / Mobile', value: phone },
        { label: 'Email (Reply-To)', value: email },
        { label: 'Profile Attachment', value: attachmentLabel },
        { label: 'Profile / Brochure Link', value: profileLink },
      ],
      notesLabel: 'Practice Overview & Experience Notes',
      notesBody: notes,
    });

    const result = await sendIntakeEmail({
      kind: 'firm',
      referenceId,
      subject,
      replyTo: email,
      text,
      html,
      attachments,
      headers: {
        'X-APR-Type': 'firm-registration',
        'X-APR-Category': 'Firm Registrations',
        'X-APR-Ref': referenceId,
        'X-APR-Jurisdictions': country,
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
      console.error('Firm registration email failed:', result.error);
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
    console.error('Unexpected error in /api/register-firm:', err);
    return Response.json(
      { ok: false, error: 'Unexpected server error. Please use the email draft fallback.' },
      { status: 500 }
    );
  } finally {
    metric('intake.submission', 1, { kind: 'firm', outcome });
    metric('intake.delivery_duration_ms', performance.now() - startedAt, {
      kind: 'firm',
      transport: transportTag,
    });
  }
}

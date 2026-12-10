import { randomBytes } from 'node:crypto';
import nodemailer from 'nodemailer';

export interface IntakeMailOptions {
  readonly kind: 'requirement' | 'enquiry';
  readonly referenceId: string;
  readonly subject: string;
  readonly replyTo: string;
  readonly text: string;
  readonly html: string;
  readonly headers: Readonly<Record<string, string>>;
}

export interface IntakeDeliveryResult {
  readonly delivered: boolean;
  readonly transport?: 'smtp' | 'resend';
  readonly unconfigured?: boolean;
  readonly error?: string;
}

export type MailSegmentCategory =
  | 'Auditing'
  | 'Accounting'
  | 'Secretarial'
  | 'Advisory'
  | 'Others';

const SERVICE_TO_CATEGORY: Readonly<Record<string, MailSegmentCategory>> = {
  'APR audit and reporting': 'Auditing',
  'Tax filing': 'Accounting',
  'Local VAT filing': 'Accounting',
  'Secretarial services': 'Secretarial',
  'Directorship services': 'Secretarial',
  Valuation: 'Advisory',
  Advisory: 'Advisory',
  Other: 'Others',
};

const SEGMENT_ORDER: readonly MailSegmentCategory[] = [
  'Auditing',
  'Accounting',
  'Secretarial',
  'Advisory',
  'Others',
];

export function resolveServiceCategories(services: readonly string[]): MailSegmentCategory[] {
  const matched = new Set<MailSegmentCategory>();
  for (const svc of services) {
    matched.add(SERVICE_TO_CATEGORY[svc] ?? 'Others');
  }
  if (!matched.size) return ['Others'];
  return SEGMENT_ORDER.filter((cat) => matched.has(cat));
}

export function resolveEnquiryCategories(text: string): MailSegmentCategory[] {
  const lower = text.toLowerCase();
  const matched = new Set<MailSegmentCategory>();
  if (/\baudit(?:ing)?\b/.test(lower)) matched.add('Auditing');
  if (/\b(?:account(?:ing|s)?|tax|vat|gst|bookkeeping)\b/.test(lower)) matched.add('Accounting');
  if (/\b(?:secretarial|director(?:ship)?|roc|compliance|(?:annual|statutory|roc)\s+filing)\b/.test(lower)) {
    matched.add('Secretarial');
  }
  if (/\b(?:advisory|valuation|structur|fema|rbi|odi)\b/.test(lower)) matched.add('Advisory');
  if (!matched.size) return ['Others'];
  return SEGMENT_ORDER.filter((cat) => matched.has(cat));
}

export function formatCategoryBrackets(categories: readonly MailSegmentCategory[]): string {
  return categories.map((c) => `[${c}]`).join(' ');
}

export function createReferenceId(kind: 'requirement' | 'enquiry'): string {
  const year = new Date().getUTCFullYear();
  const suffix = randomBytes(3).toString('hex').toUpperCase().slice(0, 5);
  return `APR-${year}-${kind === 'requirement' ? 'R' : 'E'}${suffix}`;
}

export function sanitizeSingleLine(value: unknown, maxLen = 200): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\r\n\0]+/g, ' ').trim().slice(0, maxLen);
}

export function sanitizeMultiline(value: unknown, maxLen = 5000): string {
  if (typeof value !== 'string') return '';
  return value.replace(/\0/g, '').trim().slice(0, maxLen);
}

export function sanitizeList(value: unknown, maxItems = 40): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => sanitizeSingleLine(item, 80))
    .filter(Boolean)
    .slice(0, maxItems);
}

export function isValidEmail(email: string): boolean {
  return email.length > 3 && email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

export function isValidPhone(phone: string): boolean {
  return (
    /^\+?[0-9\s\-()]{7,20}$/.test(phone) &&
    (phone.match(/\d/g)?.length ?? 0) >= 7
  );
}

export function isValidPersonName(name: string): boolean {
  return /^[\p{L}\p{M} .'-]{2,100}$/u.test(name);
}

export function isIsoDateInRange(iso: string, minYear: number, maxYear: number): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (year < minYear || year > maxYear || month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }
  const dt = new Date(Date.UTC(year, month - 1, day));
  return (
    dt.getUTCFullYear() === year &&
    dt.getUTCMonth() === month - 1 &&
    dt.getUTCDate() === day
  );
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

export function formatCalendarDate(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return iso;
  const month = MONTHS_SHORT[Number(match[2]) - 1];
  return month ? `${Number(match[3])} ${month} ${Number(match[1])}` : iso;
}

export function formatTagGroup(items: readonly string[], limit = 2): string {
  if (!items.length) return 'Unspecified';
  if (items.length <= limit) return items.join(', ');
  return `${items.slice(0, limit).join(', ')} +${items.length - limit}`;
}

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatTimestampIST(): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: 'Asia/Kolkata',
    }).format(new Date()) + ' IST';
  } catch {
    return new Date().toISOString();
  }
}

export function buildHtmlEmailLayout(params: {
  readonly badge: string;
  readonly title: string;
  readonly referenceId: string;
  readonly submittedAt: string;
  readonly tags: readonly string[];
  readonly rows: readonly { label: string; value: string }[];
  readonly notesLabel: string;
  readonly notesBody: string;
}): string {
  const safeTags = params.tags
    .filter(Boolean)
    .map(
      (tag) =>
        `<span style="display:inline-block;margin:0 6px 6px 0;padding:4px 10px;border-radius:999px;background:#f7eedc;border:1px solid #d7b16a;color:#4a3a1b;font-size:12px;font-weight:600;">${escapeHtml(tag)}</span>`
    )
    .join('');

  const safeRows = params.rows
    .map(
      (row) => `
      <tr>
        <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;color:#475569;font-size:13px;font-weight:600;width:34%;vertical-align:top;background:#f8fafc;">${escapeHtml(row.label)}</td>
        <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;color:#0f172a;font-size:14px;vertical-align:top;">${escapeHtml(row.value || 'Not provided')}</td>
      </tr>`
    )
    .join('');

  const safeNotes = params.notesBody
    ? escapeHtml(params.notesBody).replace(/\r?\n/g, '<br />')
    : '<span style="color:#64748b;">No additional message entered.</span>';

  return `<!DOCTYPE html>
<html lang="en">
  <body style="margin:0;padding:24px 12px;background:#eef3f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0f172a;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:640px;margin:0 auto;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #cbd5e1;">
      <tr>
        <td style="background:#0a1f33;padding:22px 24px;color:#ffffff;">
          <div style="font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#e8be70;font-weight:700;">${escapeHtml(params.badge)}</div>
          <h1 style="margin:6px 0 10px;font-family:Georgia,serif;font-size:21px;line-height:1.25;color:#ffffff;">${escapeHtml(params.title)}</h1>
          <div style="font-size:13px;color:#cbd5e1;">
            Reference: <strong style="color:#e8be70;">${escapeHtml(params.referenceId)}</strong> &nbsp;&middot;&nbsp; Received: ${escapeHtml(params.submittedAt)}
          </div>
        </td>
      </tr>
      <tr>
        <td style="padding:20px 24px 8px;">
          ${safeTags ? `<div style="margin-bottom:14px;">${safeTags}</div>` : ''}
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #e2e8f0;border-radius:8px;border-collapse:collapse;overflow:hidden;">
            ${safeRows}
          </table>
        </td>
      </tr>
      <tr>
        <td style="padding:14px 24px 18px;">
          <div style="font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#475569;font-weight:700;margin-bottom:8px;">${escapeHtml(params.notesLabel)}</div>
          <div style="padding:14px 16px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;font-size:14px;line-height:1.55;color:#0f172a;">
            ${safeNotes}
          </div>
        </td>
      </tr>
      <tr>
        <td style="padding:0 24px 22px;">
          <div style="padding:12px 14px;background:#f7eedc;border-left:3px solid #b9812a;border-radius:4px;font-size:12px;line-height:1.5;color:#4a3a1b;">
            <strong>Team Inbox Tip:</strong> Clicking <strong>Reply</strong> responds directly to the client. Filter incoming emails automatically in GoDaddy Webmail using the category tags (<code>[Auditing]</code>, <code>[Accounting]</code>, <code>[Secretarial]</code>, <code>[Advisory]</code>, <code>[Others]</code>) or country name.
          </div>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export async function sendIntakeEmail(options: IntakeMailOptions): Promise<IntakeDeliveryResult> {
  const mailTo = sanitizeSingleLine(process.env.MAIL_TO || 'contact@apraudit.in', 254);
  const mailFrom = sanitizeSingleLine(
    process.env.MAIL_FROM || `APR Audit Website <${process.env.SMTP_USER || 'contact@apraudit.in'}>`,
    254
  );
  const resendKey = process.env.RESEND_API_KEY?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();

  if (resendKey) {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: mailFrom,
        to: [mailTo],
        reply_to: options.replyTo,
        subject: options.subject,
        text: options.text,
        html: options.html,
        headers: options.headers,
      }),
    });

    if (!response.ok) {
      const errBody = await response.text().catch(() => '');
      return {
        delivered: false,
        transport: 'resend',
        error: `Resend API error (${response.status}): ${errBody.slice(0, 200)}`,
      };
    }

    return { delivered: true, transport: 'resend' };
  }

  if (smtpPass) {
    const smtpHost = sanitizeSingleLine(process.env.SMTP_HOST || 'smtpout.secureserver.net', 120);
    const smtpPort = Number(process.env.SMTP_PORT || '465') || 465;
    const smtpUser = sanitizeSingleLine(process.env.SMTP_USER || 'contact@apraudit.in', 254);

    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 15_000,
    });

    await transporter.sendMail({
      from: mailFrom,
      to: mailTo,
      replyTo: options.replyTo,
      subject: options.subject,
      text: options.text,
      html: options.html,
      headers: options.headers,
    });

    return { delivered: true, transport: 'smtp' };
  }

  return { delivered: false, unconfigured: true };
}

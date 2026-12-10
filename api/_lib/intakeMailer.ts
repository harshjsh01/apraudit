import { createHash, randomBytes } from 'node:crypto';
import { getCache } from '@vercel/functions';
import nodemailer from 'nodemailer';

export interface EmailAttachment {
  readonly filename: string;
  readonly content: Buffer;
  readonly contentType: string;
}

export interface IntakeMailOptions {
  readonly kind: 'requirement' | 'enquiry' | 'firm';
  readonly referenceId: string;
  readonly subject: string;
  readonly replyTo: string;
  readonly text: string;
  readonly html: string;
  readonly headers: Readonly<Record<string, string>>;
  readonly attachments?: readonly EmailAttachment[];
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
  Accounting: 'Accounting',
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
  const tags = categories.length > 1 ? ['Multi-Service', ...categories] : categories;
  return tags.map((c) => `[${c}]`).join(' ');
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  return request.headers.get('x-real-ip')?.trim() || 'unknown';
}

export function isAllowedOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return true;
  try {
    const host = new URL(origin).hostname.toLowerCase();
    return (
      host === 'apraudit.in' ||
      host === 'www.apraudit.in' ||
      host.endsWith('.vercel.app') ||
      host === 'localhost' ||
      host === '127.0.0.1'
    );
  } catch {
    return false;
  }
}

export function isFastBotSubmission(startedAt: unknown, minElapsedMs = 1200): boolean {
  if (typeof startedAt !== 'number' || !Number.isFinite(startedAt)) return false;
  const elapsed = Date.now() - startedAt;
  return elapsed >= 0 && elapsed < minElapsedMs;
}

interface RateBucket {
  count: number;
  resetAt: number;
}

export interface RateLimitResult {
  readonly allowed: boolean;
  readonly retryAfterSeconds: number;
}

const RATE_WINDOW_SECONDS = 600; // 10 minutes
const MAX_REQUESTS_PER_IP = 5;
const MAX_REQUESTS_PER_EMAIL = 3;

function hashRateKey(raw: string): string {
  return createHash('sha256').update(raw.toLowerCase().trim()).digest('hex').slice(0, 24);
}

/**
 * Region-shared per-IP and per-email rate limiter using Vercel Runtime Cache.
 * Fails open gracefully if the runtime cache service is unavailable locally.
 */
export async function checkSubmissionRateLimit(
  request: Request,
  email: string
): Promise<RateLimitResult> {
  try {
    const cache = getCache({ namespace: 'apr-intake-rl' });
    const now = Date.now();
    const ip = getClientIp(request);

    const checks: Array<{ key: string; limit: number }> = [
      { key: `ip:${hashRateKey(ip)}`, limit: MAX_REQUESTS_PER_IP },
    ];
    if (email) {
      checks.push({ key: `em:${hashRateKey(email)}`, limit: MAX_REQUESTS_PER_EMAIL });
    }

    const updatedBuckets: Array<{ key: string; next: RateBucket; ttl: number }> = [];

    for (const check of checks) {
      const existing = (await cache.get(check.key)) as RateBucket | null;
      const active = existing && existing.resetAt > now ? existing : null;
      const currentCount = active ? active.count : 0;
      const resetAt = active ? active.resetAt : now + RATE_WINDOW_SECONDS * 1000;

      if (currentCount >= check.limit) {
        return {
          allowed: false,
          retryAfterSeconds: Math.max(1, Math.ceil((resetAt - now) / 1000)),
        };
      }

      updatedBuckets.push({
        key: check.key,
        next: { count: currentCount + 1, resetAt },
        ttl: Math.max(10, Math.ceil((resetAt - now) / 1000)),
      });
    }

    await Promise.all(
      updatedBuckets.map(({ key, next, ttl }) =>
        cache.set(key, next, { ttl, name: 'intake-rate-limit' })
      )
    );

    return { allowed: true, retryAfterSeconds: 0 };
  } catch {
    return { allowed: true, retryAfterSeconds: 0 };
  }
}

export function createReferenceId(kind: 'requirement' | 'enquiry' | 'firm'): string {
  const year = new Date().getUTCFullYear();
  const suffix = randomBytes(3).toString('hex').toUpperCase().slice(0, 5);
  const code = kind === 'requirement' ? 'R' : kind === 'firm' ? 'F' : 'E';
  return `APR-${year}-${code}${suffix}`;
}

export function normalizeHttpUrl(raw: unknown, maxLen = 300): string {
  const clean = sanitizeSingleLine(raw, maxLen);
  if (!clean) return '';
  const candidate = /^https?:\/\//i.test(clean) ? clean : `https://${clean}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return '';
    if (!parsed.hostname.includes('.')) return '';
    return parsed.toString();
  } catch {
    return '';
  }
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
            <strong>Team Inbox Tip:</strong> Clicking <strong>Reply</strong> responds directly to the sender. Filter incoming mail automatically in GoDaddy Webmail using <code>[APR-FIRM]</code> (Firm Registrations), <code>[Multi-Service]</code>, then <code>[Auditing]</code>, <code>[Accounting]</code>, <code>[Secretarial]</code>, <code>[Advisory]</code>, or <code>[Others]</code>.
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
        ...(options.attachments?.length
          ? {
              attachments: options.attachments.map((att) => ({
                filename: att.filename,
                content: att.content.toString('base64'),
              })),
            }
          : {}),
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
      ...(options.attachments?.length
        ? {
            attachments: options.attachments.map((att) => ({
              filename: att.filename,
              content: att.content,
              contentType: att.contentType,
            })),
          }
        : {}),
    });

    return { delivered: true, transport: 'smtp' };
  }

  return { delivered: false, unconfigured: true };
}

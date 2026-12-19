// Central email sender.
//
// Render's free tier blocks outbound SMTP (ports 25/465/587), so the old Gmail
// SMTP transport silently fails in production. This module sends through the
// Brevo HTTPS API when BREVO_API_KEY is set, and only falls back to the legacy
// Gmail SMTP transport when no API key exists. Call sites keep working with the
// same { from, to, subject, text, html } shape they already used.
const nodemailer = require('nodemailer');

const brevoKey = () => String(process.env.BREVO_API_KEY || '').trim();
// Gmail sync already keeps an app password in GMAIL_USER/GMAIL_APP_PASSWORD.
// Reuse it when the dedicated mailer vars are absent so password reset and
// other transactional mail do not silently become "not configured".
const gmailUser = () => String(process.env.EMAIL_USER || process.env.GMAIL_USER || '').trim();
const gmailPass = () => String(process.env.EMAIL_PASS || process.env.GMAIL_APP_PASSWORD || '').trim();
// Render's free tier blocks outbound SMTP. Do not let a blocked Gmail
// connection hold a password-reset request open for two minutes.
const gmailSmtpEnabled = () => !process.env.RENDER || String(process.env.GMAIL_SMTP_ENABLED || '').toLowerCase() === 'true';
const gmailConfigured = () => gmailSmtpEnabled() && Boolean(gmailUser() && gmailPass());
const fromEmail = () => String(process.env.EMAIL_FROM || gmailUser() || 'swastiksrijanfoundation@gmail.com').trim();
const fromName = () => String(process.env.EMAIL_FROM_NAME || 'Swastik Srijan Foundation').trim();

function emailConfigured() {
  return Boolean(brevoKey() || gmailConfigured());
}

// "Name" <a@b.com>  |  a@b.com  ->  { name, email }
function parseAddress(value) {
  // Call sites pass a display name only ("Swastik Srijan Contact"); Brevo needs
  // a real address, so fall back to EMAIL_FROM whenever no "@" is present.
  if (!value || !String(value).includes('@')) {
    const label = value ? String(value).replace(/"/g, '').trim() : '';
    return { name: label || fromName(), email: fromEmail() };
  }
  const m = String(value).match(/^\s*"?([^"<]*?)"?\s*<\s*([^>]+?)\s*>\s*$/);
  if (m) return { name: (m[1] || '').trim() || fromName(), email: m[2].trim() };
  return { name: fromName(), email: String(value).trim() };
}

function toRecipients(to) {
  return (Array.isArray(to) ? to : String(to || '').split(','))
    .map((v) => String(v).trim())
    .filter(Boolean)
    .map((email) => ({ email }));
}

async function sendViaBrevo(opts) {
  const body = {
    sender: parseAddress(opts.from),
    to: toRecipients(opts.to),
    subject: opts.subject || '(no subject)',
  };
  if (opts.html) body.htmlContent = opts.html;
  if (opts.text || !opts.html) body.textContent = opts.text || '';
  if (opts.replyTo) body.replyTo = parseAddress(opts.replyTo);

  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': brevoKey(), 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw new Error(`Brevo ${res.status}: ${detail.slice(0, 300)}`);
  }
  return res.json().catch(() => ({}));
}

async function sendViaGmail(opts) {
  const user = gmailUser();
  const transporter = nodemailer.createTransport({ service: 'gmail', auth: { user, pass: gmailPass() }, connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 15000 });
  return transporter.sendMail({
    from: opts.from || `"${fromName()}" <${user}>`,
    to: opts.to,
    // Gmail answers 550 "Missing subject field" and drops the mail, so never
    // send an empty subject even when a call site forgets one.
    subject: opts.subject || '(no subject)',
    text: opts.text,
    html: opts.html,
    replyTo: opts.replyTo,
  });
}

async function deliver(opts) {
  if (brevoKey()) {
    try {
      const out = await sendViaBrevo(opts);
      return { ok: true, provider: 'brevo', id: out && out.messageId };
    } catch (e) {
      console.error('⚠️ Brevo send failed:', e.message);
      if (!gmailConfigured()) throw e;
      console.warn('↩️ Brevo failed, falling back to Gmail SMTP');
    }
  }
  const out = await sendViaGmail(opts);
  return { ok: true, provider: 'gmail', id: out && out.messageId };
}

const MAX_ATTEMPTS = 5;

async function enqueue(opts, error) {
  try {
    const { EmailOutbox } = require('../models/EmailOutbox');
    await EmailOutbox.create({
      toAddress: Array.isArray(opts.to) ? opts.to.join(',') : String(opts.to || ''),
      fromAddress: String(opts.from || ''),
      subject: String(opts.subject || '(no subject)').slice(0, 200),
      text: opts.text || null,
      html: opts.html || null,
      replyTo: opts.replyTo ? String(opts.replyTo) : null,
      status: 'pending',
      attempts: 0,
      lastError: error ? String(error.message || error).slice(0, 500) : 'Email provider not configured',
    });
    return true;
  } catch (err) {
    console.error('⚠️ Could not queue the email:', err.message);
    return false;
  }
}

/** Send now; when the provider is missing or fails, keep the mail for a retry. */
async function sendMail(opts = {}) {
  if (!emailConfigured()) {
    const queued = await enqueue(opts, null);
    console.warn(`✉️ Email not configured — ${queued ? 'queued for later' : 'dropped'}: ${opts.subject || '(no subject)'}`);
    return { ok: false, queued };
  }
  try {
    return await deliver(opts);
  } catch (e) {
    await enqueue(opts, e);
    throw e;
  }
}

/** Retry the queue; called on a timer from server.js and after a manual trigger. */
async function flushOutbox({ limit = 25 } = {}) {
  if (!emailConfigured()) return { sent: 0, failed: 0, pending: 0, skipped: true };
  const { EmailOutbox } = require('../models/EmailOutbox');
  const { Op } = require('sequelize');
  const rows = await EmailOutbox.findAll({
    where: { status: 'pending', attempts: { [Op.lt]: MAX_ATTEMPTS } },
    order: [['createdAt', 'ASC']],
    limit,
  });
  let sent = 0;
  let failed = 0;
  for (const row of rows) {
    try {
      await deliver({ from: row.fromAddress || undefined, to: row.toAddress, subject: row.subject, text: row.text, html: row.html, replyTo: row.replyTo || undefined });
      await row.update({ status: 'sent', sentAt: new Date(), attempts: row.attempts + 1, lastError: null });
      sent += 1;
    } catch (e) {
      const attempts = row.attempts + 1;
      await row.update({ attempts, lastError: String(e.message || e).slice(0, 500), status: attempts >= MAX_ATTEMPTS ? 'failed' : 'pending' });
      failed += 1;
    }
  }
  const pending = await EmailOutbox.count({ where: { status: 'pending' } });
  return { sent, failed, pending };
}

module.exports = { sendMail, emailConfigured, fromEmail, fromName, flushOutbox };

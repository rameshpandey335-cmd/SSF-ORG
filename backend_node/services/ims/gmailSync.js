const { ImapFlow } = require('imapflow');
const { simpleParser } = require('mailparser');
const gmailImport = require('./gmailImport');

const INBOX = 'INBOX';
const SENT_FALLBACK = '[Gmail]/Sent Mail';
const ALL_FALLBACK = '[Gmail]/All Mail';
const OFFICE_FOLDERS = [
  '01 - Government & Departments',
  '02 - Companies & CSR',
  '03 - NGO & Institutions',
  '04 - Banking & Finance',
  '05 - Bills & Receipts',
  '08 - Action Required',
  'Legacy / SSF Project History',
  'Legacy / Vendor History',
  'SSF Details',
  'SSF Details/Bank Statement',
  'SSF Member Data',
  'SSF_Bills',
  'Transaction Summary',
];
let running = false;
let timer = null;

const htmlToText = (html) => String(html || '')
  .replace(/<style[\s\S]*?<\/style>/gi, ' ')
  .replace(/<script[\s\S]*?<\/script>/gi, ' ')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/gi, ' ')
  .replace(/&amp;/gi, '&')
  .replace(/&lt;/gi, '<')
  .replace(/&gt;/gi, '>')
  .replace(/\s+/g, ' ')
  .trim();

const addressList = (value) => (Array.isArray(value) ? value : [])
  .map((item) => item && item.address)
  .filter(Boolean)
  .join(', ');

const firstAddress = (value) => {
  const list = Array.isArray(value) ? value : [];
  const first = list.find((item) => item && item.address) || {};
  return { name: first.name || '', email: first.address || '' };
};

async function findSentMailbox(client) {
  try {
    const mailboxes = await client.list();
    const sent = mailboxes.find((box) => String(box.specialUse || '').toLowerCase().includes('\\sent'))
      || mailboxes.find((box) => /sent/i.test(box.path || '') && !/draft/i.test(box.path || ''));
    return sent ? sent.path : SENT_FALLBACK;
  } catch {
    return SENT_FALLBACK;
  }
}

async function findAllMailbox(client) {
  try {
    const mailboxes = await client.list();
    const all = mailboxes.find((box) => String(box.specialUse || '').toLowerCase().includes('\\all'))
      || mailboxes.find((box) => /all mail/i.test(box.path || ''));
    return all ? all.path : ALL_FALLBACK;
  } catch {
    return ALL_FALLBACK;
  }
}

const NEWSLETTER_PATTERNS = [
  /handpicked (rfps|grants|courses|fellowships)/i,
  /climate trends/i,
  /latest ai news/i,
  /unwrap your december savings/i,
  /playlist is hiring/i,
  /top ai leaders/i,
  /cve remediation workflow/i,
  /verify your openhands cloud account/i,
  /verification code/i,
  /welcome to goodstack/i,
  /your organization has been added to goodstack/i,
  /connectfor\s*[-:|]?\s*(the impact edit|ki chitthi|featuring|webinar|event suggestions)/i,
  /thank-you pages/i,
  /website builder/i,
  /freebuff/i,
  /lead gen/i,
  /newsletter/i,
  /looking for your next career/i,
  /check your credit score/i,
  /popular in/i,
  /linkedin/i,
];

const isNewsletter = ({ subject, fromEmail, to }) => NEWSLETTER_PATTERNS
  .some((rx) => rx.test(subject || '') || rx.test(fromEmail || '') || rx.test(to || ''));

async function readFolder(client, path, direction, { days, limit, department }) {
  const rows = [];
  const errors = [];
  const classified = direction == null;
  const lock = await client.getMailboxLock(path);
  try {
    const since = new Date(Date.now() - days * 86400000);
    const uids = await client.search({ since }, { uid: true });
    if (!uids || !uids.length) return { rows, errors };
    // Gmail UIDs grow with arrival, so the tail is the newest mail in the window.
    const selected = uids.slice(-limit);
    for await (const msg of client.fetch(selected, {
      envelope: true, source: true, uid: true, threadId: true, internalDate: true, labels: true,
    }, { uid: true })) {
      try {
        const parsed = await simpleParser(msg.source);
        const from = firstAddress(parsed.from && parsed.from.value);
        const labels = Array.from(msg.labels || []).map((label) => String(label).toLowerCase());
        if (labels.includes('\\draft') || labels.includes('\\spam') || labels.includes('\\trash')) continue;
        const labelDepartment = Array.from(msg.labels || [])
          .find((label) => /^0[1-8] - |^Legacy |^SSF |^Transaction/i.test(String(label)) && !/Subscriptions/i.test(String(label))) || '';
        const fromEmail = (from.email || '').toLowerCase();
        const isSent = labels.includes('\\sent') || (!!fromEmail && fromEmail === String(process.env.GMAIL_USER || '').toLowerCase());
        const dir = classified ? (isSent ? 'outward' : 'inward') : direction;
        const toList = (parsed.to && parsed.to.value) || [];
        const to = addressList(toList);
        const cc = addressList(parsed.cc && parsed.cc.value);
        const bcc = addressList(parsed.bcc && parsed.bcc.value);
        const parsedDate = parsed.date || (msg.envelope && msg.envelope.date) || new Date();
        const date = parsedDate || msg.internalDate;
        const dateObj = date instanceof Date ? date : new Date(date);
        if (Number.isNaN(dateObj.getTime()) || dateObj < since) continue;
        const subject = String(parsed.subject || (msg.envelope && msg.envelope.subject) || '(no subject)').slice(0, 500);
        const messageId = String(parsed.messageId || (msg.envelope && msg.envelope.messageId) || `imap-${dir}-${msg.uid}@ssf.local`).slice(0, 998);
        const threadId = msg.threadId ? String(msg.threadId) : '';
        const lowerTo = to.toLowerCase();
        const lowerSubject = subject.toLowerCase();
        if (lowerTo.includes('unsubscribe') || lowerSubject === 'unsubscribe' || lowerSubject.startsWith('unsubscribe')) continue;
        const isGithubNoise = fromEmail.includes('github.com')
          || lowerSubject.startsWith('[swastiksrijan/')
          || lowerSubject.includes('run failed')
          || lowerSubject.includes('lint gate')
          || lowerSubject.includes('workflow run');
        if (isGithubNoise || /\botp\b/.test(lowerSubject)) continue;
        const body = (parsed.text && parsed.text.trim()) || htmlToText(parsed.html);
        const newsletter = isNewsletter({ subject, fromEmail, to });
        rows.push({
          direction: dir,
          department: department === undefined ? (classified ? path : '') : (labelDepartment || department),
          messageId,
          date: date instanceof Date ? date.toISOString() : String(date),
          sentAt: dir === 'outward' ? dateObj.toISOString() : null,
          receivedAt: dir === 'inward' ? dateObj.toISOString() : null,
          subject,
          newsletter,
          sender: from.name,
          senderEmail: from.email,
          recipient: (toList[0] && toList[0].name) || '',
          recipientEmail: (toList[0] && toList[0].address) || '',
          toEmails: to,
          ccEmails: cc,
          bccEmails: bcc,
          message: body.slice(0, 12000),
          gmailThreadId: threadId,
          gmailUrl: threadId ? `https://mail.google.com/mail/u/0/#all/${encodeURIComponent(threadId)}` : '',
          attachments: (parsed.attachments || []).slice(0, 30).map((a) => ({
            name: a.filename || '',
            type: a.contentType || '',
            size: a.size || 0,
          })).filter((a) => a.name),
        });
      } catch (error) {
        errors.push({ folder: path, uid: msg.uid, message: error.message || 'Could not parse message' });
      }
      if (rows.length >= limit) break;
    }
  } finally {
    lock.release();
  }
  return { rows, errors };
}

async function syncGmail({ days = 3650, limit = 500, dryRun = false } = {}) {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;
  if (!user || !pass) {
    const error = new Error('Gmail sync is not configured. Set GMAIL_USER and GMAIL_APP_PASSWORD.');
    error.status = 400;
    throw error;
  }

  const client = new ImapFlow({
    host: 'imap.gmail.com',
    port: 993,
    secure: true,
    auth: { user, pass },
    logger: false,
  });
  await client.connect();

  const folders = [];
  const folderErrors = [];
  const totals = { inserted: 0, skipped: 0, failed: 0, linkFailed: 0, errors: [] };
  let scanned = 0;
  const sample = [];
  try {
    let plan = [];
    let existing = new Set();
    try {
      const mailboxes = await client.list();
      existing = new Set(mailboxes.map((box) => box.path));
      const requested = String(process.env.GMAIL_SYNC_FOLDERS || '')
        .split(',').map((path) => path.trim()).filter(Boolean);
      const desired = requested.length ? requested : OFFICE_FOLDERS;
      plan = desired.filter((path) => existing.has(path)).map((path) => [path, null, days]);
    } catch {
      plan = [];
    }
    const sentPath = await findSentMailbox(client);
    const allPath = await findAllMailbox(client);
    const recentDays = Math.min(days, Math.max(1, Number(process.env.GMAIL_RECENT_DAYS) || 30));
    const sentDays = Math.min(days, Math.max(1, Number(process.env.GMAIL_SENT_DAYS) || 90));
    const inboxDays = Math.min(days, Math.max(1, Number(process.env.GMAIL_INBOX_DAYS) || 30));
    if (!existing.has(allPath)) {
      // All Mail can be hidden in some accounts.
      plan = [[INBOX, 'inward', inboxDays, ''], [sentPath, 'outward', sentDays, '']];
    } else if (!plan.length) {
      plan = [[allPath, null, recentDays, ''], [INBOX, 'inward', inboxDays, ''], [sentPath, 'outward', sentDays, '']];
    } else {
      // New sent/received mail can be unlabelled; All Mail, Inbox and Sent cover both.
      const planned = new Set(plan.map(([path]) => path));
      if (!planned.has(allPath)) plan.push([allPath, null, recentDays, '']);
      if (!planned.has(INBOX)) plan.push([INBOX, 'inward', inboxDays, '']);
      if (!planned.has(sentPath)) plan.push([sentPath, 'outward', sentDays, '']);
    }

    for (const [path, direction, folderDays, folderDepartment] of plan) {
      try {
        const part = await readFolder(client, path, direction, { days: folderDays || days, limit, department: folderDepartment });
        folders.push(path);
        folderErrors.push(...part.errors);
        scanned += part.rows.length;
        if (dryRun) {
          sample.push(...part.rows.slice(0, 5));
          continue;
        }
        if (!part.rows.length) continue;
        const result = await gmailImport.importReviewed(part.rows, {});
        totals.inserted += result.inserted || 0;
        totals.skipped += result.skipped || 0;
        totals.failed += result.failed || 0;
        totals.linkFailed += result.linkFailed || 0;
        totals.errors.push(...(result.errors || []));
      } catch (error) {
        folderErrors.push({ folder: path, message: error.message || 'Could not read folder' });
      }
    }

    if (dryRun) {
      return {
        scanned,
        inserted: 0,
        skipped: 0,
        failed: 0,
        dryRun: true,
        folders,
        folderErrors,
        sample: sample.slice(0, 5).map((row) => ({
          direction: row.direction,
          date: row.date,
          subject: row.subject,
          senderEmail: row.senderEmail,
          toEmails: row.toEmails,
        })),
      };
    }

    return { ...totals, scanned, folders, folderErrors };
  } finally {
    try { await client.logout(); } catch { /* connection may already be closed */ }
  }
}

async function syncGmailSafe(options) {
  if (running) return { busy: true, scanned: 0, inserted: 0, skipped: 0, failed: 0 };
  running = true;
  try {
    return await syncGmail(options);
  } finally {
    running = false;
  }
}

function startGmailSyncLoop() {
  if (timer || process.env.NODE_ENV === 'test') return;
  if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) return;
  if (String(process.env.GMAIL_SYNC_AUTOSTART || 'true').toLowerCase() === 'false') return;

  const days = Math.max(1, Number(process.env.GMAIL_SYNC_DAYS) || 3650);
  const limit = Math.min(500, Math.max(1, Number(process.env.GMAIL_SYNC_LIMIT) || 500));
  const run = () => syncGmailSafe({ days, limit })
    .then((result) => {
      if (result && (result.inserted || result.failed || result.folderErrors?.length)) {
        console.log(`📧 Gmail sync: scanned ${result.scanned || 0}, inserted ${result.inserted || 0}, skipped ${result.skipped || 0}, failed ${result.failed || 0}`);
      }
    })
    .catch((error) => console.error('⚠️ Gmail sync failed:', error.message));

  // Give the first deploy time for a manual dry run, then sync every five minutes.
  setTimeout(run, 5 * 60 * 1000);
  timer = setInterval(run, 5 * 60 * 1000);
  if (timer.unref) timer.unref();
}

module.exports = { syncGmail, syncGmailSafe, startGmailSyncLoop };

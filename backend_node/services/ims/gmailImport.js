// Safe, additive Gmail import for the SSF correspondence master register.
// The caller must supply reviewed/normalised messages; Gmail credentials never
// enter the IMS backend. Gmail message ID (or RFC Message-ID) is the idempotency key.
const { Op } = require('sequelize');
const { models } = require('../../models/ims');
const resource = require('./resource');
const { logAudit } = require('./audit');

const clean = (v, max = 10000) => (v == null ? '' : String(v)).trim().slice(0, max);
const dateOnly = (v) => {
  const s = clean(v, 80);
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return null;
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(d);
  const p = Object.fromEntries(parts.map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}`;
};

function gmailConversationUrl(value, threadId) {
  const supplied = clean(value, 2000);
  if (supplied) {
    try {
      const u = new URL(supplied);
      if (u.protocol === 'https:' && u.hostname === 'mail.google.com') return u.toString();
    } catch { /* reject malformed / non-Gmail links */ }
  }
  return threadId ? `https://mail.google.com/mail/u/0/#all/${encodeURIComponent(threadId)}` : '';
}

function normaliseGmailAttachments(value) {
  if (!Array.isArray(value)) return [];
  return value.slice(0, 30).map((item) => {
    const a = item || {};
    const suppliedUrl = clean(a.url, 2000);
    let url = '';
    if (suppliedUrl.startsWith('/uploads/correspondence/')) url = suppliedUrl;
    else if (suppliedUrl) {
      try {
        const u = new URL(suppliedUrl);
        if (u.protocol === 'https:' && u.hostname === 'mail.google.com') url = u.toString();
      } catch { /* only trusted Gmail or local correspondence links are retained */ }
    }
    return {
      name: clean(a.name || a.filename, 255),
      type: clean(a.type || a.mimeType, 128),
      size: Math.max(0, Number(a.size) || 0),
      gmailAttachmentId: clean(a.gmailAttachmentId || a.attachmentId, 512),
      url,
      source: 'gmail',
    };
  }).filter((a) => a.name || a.gmailAttachmentId);
}

function normalise(input) {
  const direction = clean(input.direction, 12).toLowerCase();
  const messageId = clean(input.messageId || input.gmailMessageId, 998);
  const correspondenceDate = dateOnly(input.correspondenceDate || input.date);
  if (!['inward', 'outward'].includes(direction)) throw new Error('Each import row needs direction inward or outward.');
  if (!messageId) throw new Error('Each import row needs the original Gmail Message-ID for safe deduplication.');
  if (!correspondenceDate) throw new Error('Each import row needs a valid correspondence date.');
  const sender = clean(input.sender, 500);
  const recipient = clean(input.recipient, 500);
  const subject = clean(input.subject, 500);
  if (!subject) throw new Error('Each import row needs a subject.');
  return {
    direction, messageId, correspondenceDate,
    communicationType: clean(input.communicationType, 60) || 'official_email',
    department: clean(input.department, 200),
    departmentCategory: clean(input.departmentCategory, 60),
    channel: 'email', mode: 'email',
    priority: clean(input.priority, 20) || 'normal',
    sender, senderEmail: clean(input.senderEmail, 320),
    recipient, recipientEmail: clean(input.recipientEmail, 320),
    toEmails: clean(input.toEmails, 2000), ccEmails: clean(input.ccEmails, 2000), bccEmails: clean(input.bccEmails, 2000),
    subject, message: clean(input.message || input.snippet, 12000),
    deliveryStatus: clean(input.deliveryStatus, 30) || (direction === 'outward' ? 'sent' : 'not_applicable'),
    sentAt: direction === 'outward' ? (input.sentAt || correspondenceDate) : null,
    receivedAt: direction === 'inward' ? (input.receivedAt || correspondenceDate) : null,
    replyStatus: direction === 'outward' ? 'awaiting_reply' : 'not_required',
    followUpStatus: 'not_due',
    threadId: clean(input.gmailThreadId || input.threadId, 512),
    externalRef: clean(input.gmailThreadId || input.threadId, 512),
    gmailUrl: gmailConversationUrl(input.gmailUrl, input.gmailThreadId || input.threadId),
    attachments: normaliseGmailAttachments(input.attachments),
    fileNo: clean(input.fileNo, 128),
    assignedTo: clean(input.assignedTo, 255),
    assignedToName: clean(input.assignedToName, 255),
    dueDate: dateOnly(input.dueDate),
    actionStatus: clean(input.actionStatus, 32) || 'pending',
    approvalStatus: clean(input.approvalStatus, 32) || 'not_required',
    remarks: 'Imported from Gmail after review. Gmail thread ID: ' + clean(input.gmailThreadId || input.threadId, 512),
    status: input.newsletter ? 'archived' : 'active',
    archiveReason: input.newsletter ? 'Newsletter/marketing' : null,
    archivedAt: input.newsletter ? new Date() : null,
  };
}

async function importReviewed(rows, req) {
  if (!Array.isArray(rows) || !rows.length) { const e = new Error('Provide reviewed rows to import.'); e.status = 400; throw e; }
  if (rows.length > 500) { const e = new Error('Import is limited to 500 rows per batch. Split the file into smaller batches.'); e.status = 400; throw e; }
  const result = { inserted: 0, skipped: 0, failed: 0, linkFailed: 0, records: [], errors: [] };
  for (let i = 0; i < rows.length; i += 1) {
    try {
      const payload = normalise(rows[i]);
      let existing = await models.ImsCommunication.findOne({ where: { messageId: payload.messageId } });
      // Legacy/manual rows predate Gmail Message-IDs. Match them by date,
      // direction, subject and the counterpart address, then backfill the ID so
      // the next import is deduplicated by the primary key.
      if (!existing && payload.mode === 'email') {
        const counterpart = payload.direction === 'outward' ? payload.toEmails : payload.senderEmail;
        if (counterpart) {
          const where = {
            status: { [Op.ne]: 'archived' },
            direction: payload.direction,
            subject: payload.subject,
            correspondenceDate: payload.correspondenceDate,
          };
          if (payload.direction === 'outward') where.toEmails = payload.toEmails;
          else where.senderEmail = payload.senderEmail;
          existing = await models.ImsCommunication.findOne({ where });
          if (existing) {
            if (!existing.messageId) existing.messageId = payload.messageId;
            if (!existing.threadId && payload.threadId) existing.threadId = payload.threadId;
            await existing.save();
          }
        }
      }
      if (existing) {
        let changed = false;
        if (!existing.department && payload.department) {
          existing.department = payload.department;
          changed = true;
        }
        const hasTime = (value) => {
          if (!value) return false;
          const d = new Date(value);
          return !Number.isNaN(d.getTime()) && (d.getUTCHours() || d.getUTCMinutes() || d.getUTCSeconds());
        };
        if (payload.sentAt && hasTime(payload.sentAt) && !hasTime(existing.sentAt)) {
          existing.sentAt = payload.sentAt;
          changed = true;
        }
        if (payload.receivedAt && hasTime(payload.receivedAt) && !hasTime(existing.receivedAt)) {
          existing.receivedAt = payload.receivedAt;
          changed = true;
        }
        if (payload.status === 'archived' && existing.status !== 'archived') {
          existing.status = 'archived';
          existing.archiveReason = payload.archiveReason;
          existing.archivedAt = payload.archivedAt;
          changed = true;
        }
        if (changed) await existing.save();
        result.skipped += 1;
        result.records.push({ row: i, status: 'duplicate', recordId: existing.recordId });
        continue;
      }
      const created = await resource.create('communications', payload, req, { skipDuplicateCheck: true });
      result.inserted += 1;
      result.records.push({ row: i, status: 'inserted', recordId: created.recordId, referenceNo: created.referenceNo });
      // When an inward reply shares a Gmail thread with an existing outward
      // message, link it automatically; never guess across different threads.
      // A link failure must not misreport the already-created record as failed.
      if (payload.status !== 'archived' && payload.direction === 'inward' && payload.threadId) {
        try {
          const outward = await models.ImsCommunication.findOne({
            where: { threadId: payload.threadId, direction: 'outward', status: { [require('sequelize').Op.ne]: 'archived' } },
            order: [['correspondenceDate', 'DESC'], ['id', 'DESC']],
          });
          if (outward) {
            const correspondence = require('./correspondence');
            await correspondence.linkReply(created.id, outward.id, req);
          }
        } catch (linkError) {
          result.linkFailed += 1;
          result.errors.push({ row: i, message: 'Record inserted, but reply linking failed: ' + (linkError.message || 'unknown error') });
        }
      }
    } catch (error) {
      result.failed += 1;
      result.errors.push({ row: i, message: error.message || 'Import failed' });
    }
  }
  await logAudit({ entityType: 'communications', entityId: 'gmail-import', action: 'gmail_import_batch', newValue: { inserted: result.inserted, skipped: result.skipped, failed: result.failed }, req });
  return result;
}

module.exports = { importReviewed };

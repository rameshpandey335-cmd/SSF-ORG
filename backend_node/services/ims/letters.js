// Official letter workflow (letterhead -> draft -> issue -> register).
//
// A letter is an ImsDocument of category "Official Correspondence". Drafts are
// ordinary rows; issuing one is the moment it becomes institutional record:
//   * a permanent reference number is allocated atomically (never reused),
//   * an Outward entry appears in the Correspondence register,
//   * the issued PDF is attached to both,
//   * an audit row is written.
// Issued letters are immutable; a change is a new version that supersedes the
// old one, so the paper that left the office is never silently rewritten.
const { models, sequelize } = require('../../models/ims');
const { Op } = require('sequelize');
const { nextId, currentFyStartYear } = require('./ids');
const { logAudit, link } = require('./audit');

const CATEGORY = 'Official Correspondence';

// The seven document families the office issues. The code is printed in the
// reference number, so it must stay short and stable.
const LETTER_CATEGORIES = {
  NOTICE: { en: 'Notice', hi: 'सूचना' },
  LETTER: { en: 'Letter', hi: 'पत्र' },
  'OFFICE-ORDER': { en: 'Office Order', hi: 'कार्यालय आदेश' },
  INVITATION: { en: 'Invitation', hi: 'आमंत्रण' },
  CIRCULAR: { en: 'Circular', hi: 'परिपत्र' },
  RESOLUTION: { en: 'Resolution', hi: 'संकल्प' },
  CERTIFICATE: { en: 'Certificate', hi: 'प्रमाण पत्र' },
};

// Notice periods come from the seeded governance rules (gb_notice_days = 15,
// mc_notice_days = 7) so the warning follows the rule book, not the code.
const DEFAULT_NOTICE_DAYS = { generalBody: 15, committee: 7 };

const asDate = (v) => (v ? (v instanceof Date ? v : new Date(`${String(v).slice(0, 10)}T12:00:00`)) : new Date());

function fyLabel(date) {
  const y = currentFyStartYear(asDate(date));
  return `${y}-${String((y + 1) % 100).padStart(2, '0')}`;
}

function todayInIndia() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(new Date());
  const p = Object.fromEntries(parts.map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}`;
}

function categoryCode(value) {
  const code = String(value || '').trim().toUpperCase();
  return LETTER_CATEGORIES[code] ? code : null;
}

function fail(message, status) {
  const e = new Error(message);
  e.status = status || 400;
  return e;
}

/** Highest number already printed for this prefix, read from the letter rows. */
async function maxExistingNumber(prefix, transaction) {
  const rows = await models.ImsDocument.findAll({
    where: { category: CATEGORY },
    attributes: ['data'],
    transaction,
  });
  let max = 0;
  for (const row of rows) {
    const ref = String((row.data && row.data.referenceNo) || '');
    if (!ref.startsWith(`${prefix}/`)) continue;
    const m = ref.match(/(\d+)$/);
    if (m) max = Math.max(max, parseInt(m[1], 10));
  }
  return max;
}

/**
 * SSF/HO/NOTICE/2026-27/001 — allocated under a row lock, so two officers
 * issuing at the same moment can never receive the same number.
 */
async function allocateReference(category, date, transaction) {
  const code = categoryCode(category);
  if (!code) throw fail('Choose a valid letter category before issuing.', 400);
  const fy = fyLabel(date);
  const prefix = `SSF/HO/${code}/${fy}`;
  const existing = await maxExistingNumber(prefix, transaction);

  let sequence = await models.ImsIdSequence.findOne({
    where: { prefix }, transaction, lock: transaction.LOCK.UPDATE,
  });
  if (!sequence) {
    sequence = await models.ImsIdSequence.create(
      { prefix, year: currentFyStartYear(asDate(date)), lastValue: existing },
      { transaction },
    );
    sequence = await models.ImsIdSequence.findOne({
      where: { prefix }, transaction, lock: transaction.LOCK.UPDATE,
    });
  } else if (existing > sequence.lastValue) {
    sequence.lastValue = existing;
  }
  sequence.lastValue += 1;
  await sequence.save({ transaction });
  return `${prefix}/${String(sequence.lastValue).padStart(3, '0')}`;
}

/** What the next reference would be — shown in the composer, consumes nothing. */
async function previewReference(category, date) {
  const code = categoryCode(category);
  if (!code) throw fail('Choose a valid letter category.', 400);
  const fy = fyLabel(date);
  const prefix = `SSF/HO/${code}/${fy}`;
  const existing = await maxExistingNumber(prefix);
  const sequence = await models.ImsIdSequence.findOne({ where: { prefix } });
  const next = Math.max(existing, Number(sequence && sequence.lastValue) || 0) + 1;
  return `${prefix}/${String(next).padStart(3, '0')}`;
}

async function noticeRules() {
  try {
    const rows = await models.ImsGovernanceRule.findAll({
      where: { key: { [Op.in]: ['gb_notice_days', 'mc_notice_days'] } },
    });
    const byKey = Object.fromEntries(rows.map((r) => [r.key, Number(r.value)]));
    return {
      generalBody: Number.isFinite(byKey.gb_notice_days) ? byKey.gb_notice_days : DEFAULT_NOTICE_DAYS.generalBody,
      committee: Number.isFinite(byKey.mc_notice_days) ? byKey.mc_notice_days : DEFAULT_NOTICE_DAYS.committee,
    };
  } catch {
    return { ...DEFAULT_NOTICE_DAYS };
  }
}

const daysBetween = (from, to) => Math.round((asDate(to) - asDate(from)) / 86400000);

/**
 * Notice-period warnings. These never block the office — the system states the
 * gap and the rule, and the authorised signatory decides.
 */
async function legalChecks(payload) {
  const rules = await noticeRules();
  const issueDate = payload.issueDate || todayInIndia();
  const warnings = [];
  const meetings = Array.isArray(payload.meetings) ? payload.meetings : [];
  meetings.forEach((m) => {
    if (!m || !m.date) return;
    const generalBody = m.kind === 'general_body' || /annual general|agm|आम सभा/i.test(`${m.title || ''} ${m.name || ''}`);
    const required = generalBody ? rules.generalBody : rules.committee;
    const gap = daysBetween(issueDate, m.date);
    if (gap < 0) {
      warnings.push({
        code: 'meeting_in_past',
        meeting: m.title || m.name || m.date,
        message: `Meeting on ${m.date} is earlier than the issue date ${issueDate}.`,
      });
    } else if (gap < required) {
      warnings.push({
        code: 'short_notice',
        meeting: m.title || m.name || m.date,
        required,
        days: gap,
        message: `${m.title || m.name || m.date} (${m.date}) gets ${gap} days' notice; the rule for ${generalBody ? 'a general body meeting' : 'a committee meeting'} is ${required} days.`,
      });
    }
  });
  if (payload.meetingDate && !meetings.length) {
    const gap = daysBetween(issueDate, payload.meetingDate);
    const required = rules.committee;
    if (gap >= 0 && gap < required) {
      warnings.push({
        code: 'short_notice',
        meeting: payload.meetingDate,
        required,
        days: gap,
        message: `The meeting on ${payload.meetingDate} gets ${gap} days' notice; the rule is ${required} days.`,
      });
    }
  }
  return { warnings, rules, issueDate };
}

const text = (v, max = 4000) => String(v == null ? '' : v).trim().slice(0, max);

function normalise(payload = {}) {
  const data = payload.data && typeof payload.data === 'object' ? payload.data : {};
  const merged = { ...data, ...payload };
  const category = categoryCode(merged.category || merged.letterCategory || payload.docType) || 'LETTER';
  return {
    category,
    heading: text(merged.heading, 200),
    subject: text(merged.subject, 400),
    body: text(merged.body, 20000),
    toName: text(merged.toName, 200),
    toDesignation: text(merged.toDesignation, 200),
    toOrg: text(merged.toOrg, 300),
    toAddress: text(merged.toAddress, 600),
    toEmail: text(merged.toEmail, 300),
    photoUrl: text(merged.photoUrl, 500),
    letterKind: text(merged.letterKind, 40) || null,
    nature: text(merged.nature, 20) || null,
    designationEn: text(merged.designationEn, 200),
    department: text(merged.department, 160),
    toLine: text(merged.toLine, 300),
    acceptancePage: merged.acceptancePage === true,
    duties: text(merged.duties, 6000),
    terms: text(merged.terms, 6000),
    note: text(merged.note, 1200),
    salutation: text(merged.salutation, 200),
    closing: text(merged.closing, 400),
    enclosures: text(merged.enclosures, 600),
    cc: text(merged.cc, 600),
    signatoryName: text(merged.signatoryName, 200),
    signatoryDesignation: text(merged.signatoryDesignation, 200),
    signatoryMode: merged.signatoryMode === 'trio' ? 'trio' : 'single',
    issueDate: text(merged.issueDate, 10) || todayInIndia(),
    letterDate: text(merged.letterDate || merged.date, 10) || todayInIndia(),
    language: ['both', 'hi', 'en'].includes(merged.language) ? merged.language : 'both',
    meetings: Array.isArray(merged.meetings) ? merged.meetings.slice(0, 20).map((m) => ({
      title: text(m && (m.title || m.name), 300),
      kind: m && m.kind === 'general_body' ? 'general_body' : 'committee',
      date: text(m && m.date, 10),
      time: text(m && m.time, 40),
      venue: text(m && m.venue, 400),
      purpose: text(m && m.purpose, 1200),
    })) : [],
    referenceNo: text(merged.referenceNo, 60) || null,
  };
}

function validateForIssue(f) {
  if (!f.subject) throw fail('A subject is required before a letter can be issued.', 400);
  if (!f.body) throw fail('The letter body is required before a letter can be issued.', 400);
  if (f.signatoryMode !== 'trio' && (!f.signatoryName || !f.signatoryDesignation)) {
    throw fail('The signatory name and designation are required before a letter can be issued.', 400);
  }
  if (!f.toName && !f.toOrg && !f.toDesignation) {
    throw fail('Add the recipient before a letter can be issued.', 400);
  }
}

async function createDraft(payload = {}, req) {
  const f = normalise(payload);
  if (!f.subject && !f.body) throw fail('Write a subject or the letter body before saving a draft.', 400);
  const actor = (req && req.headers && req.headers['x-office-actor']) || null;
  const recordId = await nextId('LTR', currentFyStartYear(asDate(f.issueDate)));
  const row = await models.ImsDocument.create({
    recordId,
    status: 'draft',
    title: f.subject || `${LETTER_CATEGORIES[f.category].en} — ${f.toOrg || f.toName || 'draft'}`,
    category: CATEGORY,
    docType: LETTER_CATEGORIES[f.category].en,
    issueDate: f.issueDate,
    owner: f.signatoryName || null,
    source: 'SSF Letterhead Studio',
    approvedBy: f.signatoryDesignation || null,
    createdBy: actor,
    createdByName: actor,
    data: { ...f, stage: 'draft' },
  });
  await logAudit({ entityType: 'documents', entityId: row.recordId, action: 'create', newValue: { status: 'draft', category: f.category, subject: f.subject }, req });
  return row;
}

async function updateDraft(id, payload = {}, req) {
  const row = await models.ImsDocument.findByPk(id);
  if (!row || row.category !== CATEGORY) throw fail('Letter not found.', 404);
  if (row.status !== 'draft') {
    throw fail('An issued letter cannot be edited. Use "Amend" to issue a new version.', 409);
  }
  const f = normalise({ ...(row.data || {}), ...payload });
  const actor = (req && req.headers && req.headers['x-office-actor']) || null;
  row.data = { ...f, stage: 'draft' };
  row.title = f.subject || row.title;
  row.docType = LETTER_CATEGORIES[f.category].en;
  row.issueDate = f.issueDate;
  row.owner = f.signatoryName || row.owner;
  row.updatedBy = actor;
  row.changed('data', true);
  await row.save();
  await logAudit({ entityType: 'documents', entityId: row.recordId, action: 'update', newValue: { subject: f.subject }, req });
  return row;
}

// A letter may only point at a file we store: a relative path from our own
// upload routes, the Cloudinary account, or our public API host. Any other
// https host is refused, so a record can never link to someone else's file.
const STORED_PATH_PREFIXES = ['/api/files/', '/api/ims/correspondence/files/'];
function isStoredFileUrl(url) {
  if (STORED_PATH_PREFIXES.some((prefix) => url.startsWith(prefix))) return true;
  const cloud = process.env.CLOUDINARY_CLOUD_NAME;
  if (cloud && url.startsWith(`https://res.cloudinary.com/${cloud}/`)) return true;
  const base = (process.env.PUBLIC_BASE_URL || '').replace(/\/+$/, '');
  return Boolean(base) && url.startsWith(`${base}/api/`);
}

/**
 * Final issue: one transaction covers the reference number, the letter row and
 * the Correspondence register entry, so a half-issued letter cannot exist.
 */
async function issueOnce(id, payload = {}, req) {
  const actor = (req && req.headers && req.headers['x-office-actor']) || null;
  const attachmentUrl = text(payload.attachmentUrl, 1000) || null;
  if (attachmentUrl && !isStoredFileUrl(attachmentUrl)) {
    throw fail('The PDF attachment must be an uploaded file URL.', 400);
  }
  const outcome = await sequelize.transaction(async (t) => {
    const row = await models.ImsDocument.findByPk(id, { transaction: t, lock: t.LOCK.UPDATE });
    if (!row || row.category !== CATEGORY) throw fail('Letter not found.', 404);
    if (row.status === 'issued') throw fail('This letter is already issued.', 409);
    if (row.status !== 'draft') throw fail(`A ${row.status} letter cannot be issued.`, 409);

    const f = normalise({ ...(row.data || {}), ...(payload.data || {}) });
    validateForIssue(f);

    // A number reserved for the PDF is reused, never replaced.
    const referenceNo = f.referenceNo || await allocateReference(f.category, f.issueDate, t);
    const issueDate = f.issueDate;
    const issuedAt = new Date().toISOString();

    row.status = 'issued';
    row.issueDate = issueDate;
    row.fileUrl = attachmentUrl || row.fileUrl;
    row.approvedBy = f.signatoryDesignation || row.approvedBy;
    row.updatedBy = actor;
    row.data = {
      ...f,
      stage: 'issued',
      referenceNo,
      issuedAt,
      issuedBy: actor || 'system',
      pdfUrl: attachmentUrl || null,
    };
    row.changed('data', true);
    await row.save({ transaction: t });

    const commRecordId = await nextId('CMP', currentFyStartYear(asDate(issueDate)), models.ImsCommunication);
    const communication = await models.ImsCommunication.create({
      recordId: commRecordId,
      status: 'open',
      createdBy: actor,
      createdByName: actor,
      referenceNo,
      correspondenceDate: issueDate,
      communicationType: f.category,
      channel: 'letter',
      mode: payload.mode || 'hand_delivery',
      direction: 'outward',
      priority: 'normal',
      department: f.toOrg || null,
      recipient: [f.toName, f.toOrg].filter(Boolean).join(', ') || f.toDesignation || null,
      recipientDesignation: f.toDesignation || null,
      recipientEmail: f.toEmail || null,
      toEmails: f.toEmail || null,
      sender: f.signatoryName || null,
      senderDesignation: f.signatoryDesignation || null,
      subject: f.subject,
      message: [f.subject, f.body].filter(Boolean).join('\n\n').slice(0, 8000),
      attachmentUrl,
      deliveryStatus: 'pending',
      replyStatus: 'awaiting_reply',
      followUpStatus: 'not_due',
      actionStatus: 'pending',
      approvalStatus: 'approved',
      approvedBy: f.signatoryName || null,
      approvedAt: new Date(),
      fileNo: referenceNo,
      relatedType: 'documents',
      relatedId: row.id,
      data: { letterId: row.id, letterRecordId: row.recordId, category: f.category },
    }, { transaction: t });

    row.data = { ...row.data, communicationId: communication.id, communicationRecordId: communication.recordId };
    row.changed('data', true);
    await row.save({ transaction: t });

    return { document: row, communication };
  });

  await link('documents', outcome.document.recordId, 'communications', outcome.communication.recordId, 'issued_as', { referenceNo: outcome.document.data.referenceNo });
  await logAudit({
    entityType: 'documents',
    entityId: outcome.document.recordId,
    action: 'issue',
    newValue: { referenceNo: outcome.document.data.referenceNo, communication: outcome.communication.recordId },
    req,
  });
  return {
    document: outcome.document,
    communication: outcome.communication,
    referenceNo: outcome.document.data.referenceNo,
  };
}

/**
 * Reserve the next number so the PDF can be printed with it on the sheet. The
 * reservation is permanent: a cancelled or abandoned draft never releases it,
 * which is what keeps every printed number unique.
 */
async function reserve(id, req) {
  return sequelize.transaction(async (t) => {
    const row = await models.ImsDocument.findByPk(id, { transaction: t, lock: t.LOCK.UPDATE });
    if (!row || row.category !== CATEGORY) throw fail('Letter not found.', 404);
    if (row.status !== 'draft') throw fail('Only a draft can take a reference number.', 409);
    const f = normalise(row.data || {});
    validateForIssue(f);
    if (row.data && row.data.referenceNo) return { document: row, referenceNo: row.data.referenceNo };
    const referenceNo = await allocateReference(f.category, f.issueDate, t);
    row.data = { ...(row.data || {}), referenceNo, reservedAt: new Date().toISOString() };
    row.changed('data', true);
    await row.save({ transaction: t });
    await logAudit({ entityType: 'documents', entityId: row.recordId, action: 'reserve', newValue: { referenceNo }, req });
    return { document: row, referenceNo };
  });
}

/**
 * Two officers can press "Final issue" at the same moment. The row locks make
 * the numbers unique; this retry covers the rare case where the database
 * reports a duplicate on the register row itself, so the second press simply
 * gets the next number instead of an error.
 */
async function issue(id, payload = {}, req) {
  let lastError;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      return await issueOnce(id, payload, req);
    } catch (e) {
      lastError = e;
      const duplicate = e && (e.name === 'SequelizeUniqueConstraintError' || /duplicate key|unique constraint/i.test(e.message || ''));
      if (!duplicate) throw e;
    }
  }
  throw lastError;
}

/** A change to an issued letter creates a new draft version; the old one stays. */
async function amend(id, payload = {}, req) {
  const actor = (req && req.headers && req.headers['x-office-actor']) || null;
  const original = await models.ImsDocument.findByPk(id);
  if (!original || original.category !== CATEGORY) throw fail('Letter not found.', 404);
  if (original.status !== 'issued') throw fail('Only an issued letter can be amended.', 409);
  const base = { ...(original.data || {}), ...(payload.data || {}) };
  const f = normalise(base);
  const recordId = await nextId('LTR', currentFyStartYear(asDate(f.issueDate)));
  const copy = await models.ImsDocument.create({
    recordId,
    status: 'draft',
    title: original.title,
    category: CATEGORY,
    docType: original.docType,
    issueDate: f.issueDate,
    owner: f.signatoryName,
    source: 'SSF Letterhead Studio (amendment)',
    approvedBy: null,
    createdBy: actor,
    createdByName: actor,
    data: { ...f, stage: 'draft', supersedesId: original.id, supersedesRecordId: original.recordId },
  });
  original.status = 'superseded';
  original.updatedBy = actor;
  original.data = { ...(original.data || {}), supersededBy: copy.recordId, supersededAt: new Date().toISOString() };
  original.changed('data', true);
  await original.save();
  await link('documents', copy.recordId, 'documents', original.recordId, 'supersedes');
  await logAudit({ entityType: 'documents', entityId: copy.recordId, action: 'amend', oldValue: { recordId: original.recordId }, newValue: { recordId: copy.recordId }, req });
  return copy;
}

/** Cancelling keeps the number reserved and the paper traceable. */
async function cancel(id, payload = {}, req) {
  const row = await models.ImsDocument.findByPk(id);
  if (!row || row.category !== CATEGORY) throw fail('Letter not found.', 404);
  if (row.status === 'cancelled') return row;
  if (!['draft', 'issued'].includes(row.status)) throw fail(`A ${row.status} letter cannot be cancelled.`, 409);
  const actor = (req && req.headers && req.headers['x-office-actor']) || null;
  const reason = text(payload.reason, 500);
  if (!reason) throw fail('A reason is required to cancel a letter.', 400);
  const before = row.status;
  row.status = 'cancelled';
  row.updatedBy = actor;
  row.data = { ...(row.data || {}), cancelledAt: new Date().toISOString(), cancelledBy: actor || 'system', cancelReason: reason };
  row.changed('data', true);
  await row.save();
  await logAudit({ entityType: 'documents', entityId: row.recordId, action: 'cancel', oldValue: { status: before }, newValue: { status: 'cancelled', reason }, req });
  return row;
}

// A draft never entered the register, so it can be removed outright. Anything
// issued or superseded keeps its number for the audit trail and is cancelled
// instead of deleted.
async function removeDraft(id, req) {
  const row = await models.ImsDocument.findByPk(id);
  if (!row || row.category !== CATEGORY) throw fail('Letter not found.', 404);
  if (row.status !== 'draft') {
    throw fail('Only a draft can be deleted. An issued letter must be cancelled.', 409);
  }
  const actor = (req && req.headers && req.headers['x-office-actor']) || null;
  const snapshot = { recordId: row.recordId, subject: (row.data || {}).subject || row.title };
  await row.destroy();
  await logAudit({ entityType: 'documents', entityId: snapshot.recordId, action: 'delete', oldValue: snapshot, req });
  return { deleted: true, recordId: snapshot.recordId, by: actor || 'system' };
}

async function list(query = {}) {
  const where = { category: CATEGORY };
  const status = String(query.status || '').trim();
  if (status) where.status = status;
  else where.status = { [Op.ne]: 'archived' };
  if (query.search) {
    const like = { [Op.iLike]: `%${String(query.search).trim()}%` };
    where[Op.or] = [{ title: like }, { docType: like }, { recordId: like }];
  }
  const limit = Math.min(Number(query.limit) || 100, 500);
  const rows = await models.ImsDocument.findAll({ where, order: [['id', 'DESC']], limit });
  return { records: rows, categories: LETTER_CATEGORIES };
}

module.exports = {
  CATEGORY, LETTER_CATEGORIES, createDraft, updateDraft, reserve, issue, amend, cancel, removeDraft, list,
  previewReference, legalChecks, noticeRules,
};

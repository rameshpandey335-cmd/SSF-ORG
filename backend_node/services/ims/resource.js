// Generic SSF-IMS resource engine.
// Every module reuses this: permanent id, audit trail, soft-archive, duplicate check.
const { Op } = require('sequelize');
const { models } = require('../../models/ims');
const { nextId } = require('./ids');
const { logAudit, link, relationsOf } = require('./audit');

// module key -> { model, prefix, nameField, duplicateKeys }
const RESOURCES = {
  persons:      { model: models.ImsPerson,        prefix: 'PERSON',  name: 'fullName', dup: ['mobile', 'email'] },
  members:      { model: models.ImsMembership,    prefix: 'MEM',     name: 'memberNo', dup: [] },
  membershipContributions: { model: models.ImsMembershipContribution, prefix: 'MFEE', name: 'receiptNo', dup: [] },
  organisations:{ model: models.ImsOrganisation,  prefix: 'ORG',     name: 'name', dup: [] },
  orgProfile:   { model: models.ImsOrgProfile,    prefix: 'ORGP',    name: 'organizationName', dup: [] },
  committees:   { model: models.ImsCommittee,     prefix: 'CMT',     name: 'name', dup: [] },
  committeeMembers: { model: models.ImsCommitteeMember, prefix: 'CMM', name: 'position', dup: [] },
  meetings:     { model: models.ImsMeeting,       prefix: 'MEET',    name: 'title', dup: [] },
  attendees:    { model: models.ImsMeetingAttendee, prefix: 'ATT',   name: 'attendance', dup: [] },
  resolutions:  { model: models.ImsResolution,    prefix: 'RES',     name: 'title', dup: [] },
  actions:      { model: models.ImsAction,        prefix: 'ACTION',  name: 'title', dup: [] },
  notices:      { model: models.ImsNotice,        prefix: 'NTC',     name: 'subject', dup: [] },
  cases:        { model: models.ImsCase,          prefix: 'CASE',    name: 'title', dup: [] },
  programmes:   { model: models.ImsProgramme,     prefix: 'PROGRAM', name: 'name', dup: [] },
  projects:     { model: models.ImsProject,       prefix: 'PROJECT', name: 'name', dup: [] },
  activities:   { model: models.ImsActivity,      prefix: 'ACT',     name: 'title', dup: [] },
  beneficiaries:{ model: models.ImsBeneficiary,   prefix: 'BEN',     name: 'household', dup: [] },
  financialYears:{ model: models.ImsFinancialYear, prefix: 'FY',     name: 'label', dup: [] },
  funds:        { model: models.ImsFund,          prefix: 'FUND',    name: 'name', dup: [] },
  costCentres:  { model: models.ImsCostCentre,    prefix: 'CC',      name: 'name', dup: ['name'] },
  accounts:     { model: models.ImsAccount,       prefix: 'COA',     name: 'name', dup: ['code'] },
  parties:      { model: models.ImsParty,         prefix: 'PTY',     name: 'name', dup: [] },
  bankAccounts: { model: models.ImsBankAccount,   prefix: 'BNK',     name: 'accountNo', dup: [] },
  cashAccounts: { model: models.ImsCashAccount,   prefix: 'CSH',     name: 'name', dup: [] },
  transactions: { model: models.ImsTransaction,   prefix: 'TXN',     name: 'transactionNo', dup: [] },
  vouchers:     { model: models.ImsVoucher,       prefix: 'VCH',     name: 'voucherNo', dup: [] },
  ledger:       { model: models.ImsLedgerEntry,   prefix: 'LED',     name: 'entryNo', dup: [] },
  budgets:      { model: models.ImsBudget,        prefix: 'BUD',     name: 'period', dup: [] },
  donors:       { model: models.ImsDonor,         prefix: 'DON',     name: 'donorType', dup: [] },
  donations:    { model: models.ImsDonation,      prefix: 'DONATION',name: 'receiptNo', dup: [] },
  grants:       { model: models.ImsGrant,         prefix: 'GRANT',   name: 'utilisationCertNo', dup: [] },
  proposals:    { model: models.ImsProposal,      prefix: 'PROP',    name: 'programName', dup: [] },
  assets:       { model: models.ImsAsset,         prefix: 'ASSET',   name: 'name', dup: [] },
  inventory:    { model: models.ImsInventoryItem, prefix: 'INV',     name: 'name', dup: [] },
  employees:    { model: models.ImsEmployee,      prefix: 'EMP',     name: 'designation', dup: [] },
  volunteers:   { model: models.ImsVolunteer,     prefix: 'VOL',     name: 'skills', dup: [] },
  chapters:     { model: models.ImsChapter,       prefix: 'CHP',     name: 'name', dup: ['name'] },
  chapterMembers:{ model: models.ImsChapterMember,prefix: 'CHM',     name: 'fullName', dup: [] },
  volunteerTasks:{ model: models.ImsVolunteerTask,prefix: 'VTASK',   name: 'title', dup: [] },
  volunteerFunds:{ model: models.ImsVolunteerFund,prefix: 'VFUND',   name: 'donorName', dup: [] },
  attendance:   { model: models.ImsAttendance,    prefix: 'ATD',     name: 'attStatus', dup: [] },
  compliance:   { model: models.ImsCompliance,    prefix: 'CMP',     name: 'obligation', dup: [] },
  agreements:   { model: models.ImsAgreement,     prefix: 'AGR',     name: 'title', dup: [] },
  audits:       { model: models.ImsAudit,         prefix: 'AUDIT',   name: 'auditor', dup: [] },
  risks:        { model: models.ImsRisk,          prefix: 'RSK',     name: 'title', dup: [] },
  documents:    { model: models.ImsDocument,      prefix: 'DOC',     name: 'title', dup: [] },
  communications:{ model: models.ImsCommunication,prefix: 'COM',     name: 'subject', dup: [] },
  policies:     { model: models.ImsPolicy,        prefix: 'POL',     name: 'title', dup: [] },
  governanceRules:{ model: models.ImsGovernanceRule, prefix: 'RULE', name: 'key', dup: [] },
  officeHistory:{ model: models.ImsOfficeHistory, prefix: 'OFH',  name: 'fullName', dup: [], flatData: true },
  institutionalHistory:{ model: models.ImsInstitutionHistory, prefix: 'INS', name: 'sectionName', dup: [] },
  users:        { model: models.ImsUser,          prefix: 'USR',     name: 'username', dup: ['username', 'email'] },
};

// The browser form marks these fields required; the API enforces the same list
// so a register row can never be saved without its identity.
const REQUIRED_FIELDS = {
  persons: ['fullName'],
  members: ['personId', 'category'],
  meetings: ['title'],
  resolutions: ['title'],
  actions: ['title'],
  cases: ['title'],
  projects: ['name'],
  activities: ['title'],
  transactions: ['amount'],
  donations: ['amount'],
  donors: ['personId'],
  funds: ['name'],
  accounts: ['code', 'name'],
  financialYears: ['label'],
  assets: ['name'],
  documents: ['title'],
  risks: ['title'],
  policies: ['title'],
  governanceRules: ['key'],
  committeeMembers: ['personId'],
  committees: ['name'],
  organisations: ['name'],
  programmes: ['name'],
  beneficiaries: ['personId'],
  employees: ['personId'],
  chapters: ['name', 'level'],
  chapterMembers: ['chapterId', 'personId'],
  volunteerTasks: ['title'],
  volunteerFunds: ['donorName'],
  parties: ['name'],
  bankAccounts: ['bankName'],
  cashAccounts: ['name'],
  costCentres: ['name'],
  inventory: ['name'],
  agreements: ['title'],
  communications: ['direction', 'correspondenceDate', 'subject'],
  users: ['username'],
  notices: ['subject'],
  attendees: ['meetingId', 'personId'],
  budgets: ['amount'],
};

const isBlank = (value) => value === undefined || value === null
  || (typeof value === 'string' && value.trim() === '');

function assertRequired(key, payload, partial = false) {
  const fields = REQUIRED_FIELDS[key];
  if (!fields || !payload || typeof payload !== 'object') return;
  const nested = payload.data && typeof payload.data === 'object' ? payload.data : {};
  const missing = fields.filter((field) => {
    const own = Object.prototype.hasOwnProperty.call(payload, field);
    const inData = Object.prototype.hasOwnProperty.call(nested, field);
    if (partial && !own && !inData) return false;
    return isBlank(own ? payload[field] : nested[field]);
  });
  if (missing.length) {
    const err = new Error(`Required field${missing.length > 1 ? 's' : ''} missing: ${missing.join(', ')}`);
    err.status = 400;
    err.fields = missing;
    throw err;
  }
}

function getResource(key) {
  const r = RESOURCES[key];
  if (!r) {
    const err = new Error('Unknown IMS resource: ' + key);
    err.status = 404;
    throw err;
  }
  return r;
}

/** Duplicate detection before create. Returns array of likely matches. */
async function findDuplicates(key, payload) {
  const r = getResource(key);
  if (!r.dup || !r.dup.length) return [];
  const where = {};
  for (const f of r.dup) {
    if (payload[f]) where[f] = payload[f];
  }
  if (!Object.keys(where).length) return [];
  const { Op } = require('sequelize');
  const ors = Object.entries(where).map(([f, v]) => ({ [f]: v }));
  const rows = await r.model.findAll({
    where: { [Op.or]: ors, status: { [Op.ne]: 'archived' } },
    limit: 5,
  });
  return rows.map(x => ({ recordId: x.recordId, id: x.id, name: x[r.name], matched: Object.keys(where) }));
}

// Resources that grant a role to the linked Person automatically.
// key -> { roleCode, personField, refType }
const ROLE_HOOKS = {
  members:        { roleCode: 'member',        personField: 'personId', refType: 'members' },
  donors:         { roleCode: 'donor',         personField: 'personId', refType: 'donors' },
  volunteers:     { roleCode: 'volunteer',     personField: 'personId', refType: 'volunteers' },
  employees:      { roleCode: 'employee',      personField: 'personId', refType: 'employees' },
  beneficiaries:  { roleCode: 'beneficiary',   personField: 'personId', refType: 'beneficiaries' },
  committeeMembers: { roleCode: 'committee',   personField: 'personId', refType: 'committeeMembers' },
};

async function grantRole(key, row) {
  const hook = ROLE_HOOKS[key];
  if (!hook) return;
  const personId = row[hook.personField];
  if (!personId) return;
  await models.ImsPersonRole.findOrCreate({
    where: { personId, roleCode: hook.roleCode, refId: row.id },
    defaults: {
      personId, roleCode: hook.roleCode, refType: hook.refType, refId: row.id,
      recordId: 'PR-' + row.id + '-' + hook.roleCode, status: 'active',
    },
  });
}

// Office-history style resources keep the full record nested under `data`
// (old Digital Office contract) while also mirroring the fields onto real
// columns so the register can be listed/filtered. Empty DATEONLY values are
// normalised to null so Postgres never sees '' / 'Invalid date'.
function flatColumns(r, payload) {
  if (!r.flatData || !payload || typeof payload.data !== 'object' || payload.data === null) return {};
  const out = { ...payload.data };
  for (const k of ['eventDate', 'meetingDate', 'recordDate']) {
    if (k in out && (out[k] === '' || out[k] === 'Invalid date')) out[k] = null;
  }
  return out;
}


// ---- Niyamavali (MP Societies Act 1973 bye-laws) rule checks ---------------
// Rule 5: the four statutory membership categories. Legacy labels raised by the
// old registers are flagged instead of rejected so existing rows stay editable.
const MEMBER_CATEGORIES = ['Guardian/Patron', 'Lifetime', 'Ordinary', 'Honorary'];
// Rule 10: notice period and quorum differ by meeting type.
const GB_TYPES = ['General Body', 'AGM', 'Special General Body'];
const NOTICE_DAYS = { 'General Body': 15, AGM: 15, 'Special General Body': 15, 'Managing Committee': 7, 'Committee Meeting': 7 };

function applyRuleChecks(key, payload) {
  if (!payload || typeof payload !== 'object') return payload;
  const warnings = Array.isArray(payload.data && payload.data.ruleWarnings) ? payload.data.ruleWarnings.slice() : [];

  if (key === 'meetings') {
    const type = payload.meetingType;
    const isGB = GB_TYPES.includes(type);
    if (!payload.quorumRequired && (isGB || NOTICE_DAYS[type])) payload.quorumRequired = isGB ? '3/5' : '1/2';
    const need = NOTICE_DAYS[type];
    if (payload.noticeDate && payload.meetingDate && need) {
      const gap = Math.round((Date.parse(payload.meetingDate) - Date.parse(payload.noticeDate)) / 86400000);
      if (gap < need) warnings.push(`Rule 10: notice given ${gap} day(s), ${need} day(s) required`);
    }
    if (!payload.noticeDate && payload.meetingDate && need) {
      warnings.push(`Rule 10: notice date not recorded (${need} days required)`);
    }
  }

  if (key === 'members' && payload.category && !MEMBER_CATEGORIES.includes(payload.category)) {
    warnings.push(`Rule 5: "${payload.category}" is not one of the four statute categories (${MEMBER_CATEGORIES.join(', ')})`);
  }


  // Rule 17(4): the Secretary may spend up to Rs 5,000 at a time.
  // Rule 20: daily expense float with the Treasurer is capped at Rs 4,500.
  if (key === 'transactions' || key === 'vouchers') {
    const amt = Number(payload.amount || 0);
    const mode = String(payload.paymentMode || '').toLowerCase();
    if (payload.direction === 'out' || payload.transactionType === 'expense') {
      if (amt > 5000) warnings.push('Rule 17(4): single payment above Rs 5,000 needs Managing Committee approval (Secretary limit)');
      if (amt > 4500 && mode === 'cash') warnings.push('Rule 20: cash payment above Rs 4,500 exceeds the Treasurer float limit');
    }
    if (payload.bankAccountId && !payload.chequeNo && !payload.referenceNo && !(payload.data && payload.data.jointSignatories)) {
      warnings.push('Rule 20: bank withdrawal needs joint signatures of President/Secretary and Treasurer');
    }
  }

  // Rules 14(7) and 24: immovable property cannot be acquired or transferred
  // without the Registrar's written permission.
  if (key === 'assets') {
    const immovable = String(payload.assetType || (payload.data && payload.data.assetType) || '').toLowerCase();
    if (immovable.includes('immovable') || immovable.includes('land') || immovable.includes('building')) {
      if (!(payload.data && payload.data.registrarPermissionRef)) {
        warnings.push('Rule 24: immovable property needs the Registrar written permission reference');
      }
    }
  }


  // Policy §8: a meeting adjourned for an hour to the same day/place needs no quorum.
  if (key === 'meetings' && (payload.adjournedFrom || (payload.data && payload.data.adjournedFrom))) {
    warnings.length = 0;
    if (payload.data) delete payload.data.ruleWarnings;
  }

  // Policy §9: a Special General Body Meeting needs a written demand from 2/3 members.
  if (key === 'meetings' && /special/i.test(String(payload.meetingType || ''))) {
    if (!(payload.data && (payload.data.demandRef || payload.data.demandCount))) {
      warnings.push('Policy §9: Special General Body Meeting needs a written demand reference from at least 2/3 members');
    }
  }

  // Policy §4: committee term is 3 years, extendable by at most 6 months.
  if (key === 'committees' || key === 'committeeMembers') {
    const start = payload.termStart || (payload.data && payload.data.termStart);
    const end = payload.termEnd || (payload.data && payload.data.termEnd);
    if (start && end) {
      const months = (new Date(end) - new Date(start)) / (1000 * 60 * 60 * 24 * 30.44);
      if (months > 42) warnings.push('Policy §4: committee term exceeds 3 years + 6 months extension — General Body approval required');
    }
  }

  if (warnings.length) payload.data = { ...(payload.data || {}), ruleWarnings: warnings };
  return payload;
}

async function create(key, payload, req, opts = {}) {
  const r = getResource(key);
  assertRequired(key, payload);
  applyRuleChecks(key, payload);
  // One email should appear only once in the register. Gmail messageId is the
  // strongest key; legacy/manual rows fall back to date + subject + counterpart.
  if (key === 'communications' && payload.mode === 'email'
      && !opts.skipDuplicateCheck && !opts.allowDuplicate) {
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
      const existing = await r.model.findOne({ where });
      if (existing) {
        const err = new Error(`This email is already in the register (${existing.referenceNo || existing.recordId}).`);
        err.status = 409;
        err.duplicates = [existing];
        throw err;
      }
    }
  }
  // Policy §26: a resolution dated before the meeting it belongs to is a
  // backdated entry, which the integrity clause forbids.
  if (key === 'resolutions' && payload.meetingId) {
    const rDate = payload.resolutionDate || payload.effectiveDate;
    const where = /^\d+$/.test(String(payload.meetingId)) ? { id: payload.meetingId } : { recordId: payload.meetingId };
    const meeting = rDate ? await models.ImsMeeting.findOne({ where }) : null;
    if (meeting && meeting.meetingDate && String(rDate) < String(meeting.meetingDate)) {
      payload.data = {
        ...(payload.data || {}),
        ruleWarnings: [...((payload.data && payload.data.ruleWarnings) || []),
          `Policy §26: resolution dated ${rDate} is earlier than its meeting ${meeting.recordId} (${meeting.meetingDate}) — backdated entry`],
      };
    }
  }
  const dupes = opts.skipDuplicateCheck ? [] : await findDuplicates(key, payload);
  if (dupes.length && !opts.allowDuplicate) {
    const err = new Error('Possible existing record found.');
    err.status = 409;
    err.duplicates = dupes;
    throw err;
  }
  const recordId = payload.recordId || await nextId(r.prefix, opts.year, r.model);
  // Correspondence gets a human-readable reference (SSF/OUT/2026-27/001) unless
  // one was supplied, and sensible status defaults so the registers/reports work
  // out of the box.
  if (key === 'communications') {
    const corr = require('./correspondence');
    if (!['inward', 'outward'].includes(payload.direction)) {
      const e = new Error('Direction must be inward or outward.'); e.status = 400; throw e;
    }
    if (!payload.correspondenceDate) {
      const e = new Error('Correspondence date is required.'); e.status = 400; throw e;
    }
    if (!payload.referenceNo) payload.referenceNo = await corr.nextReference(payload.direction, payload.correspondenceDate);
    const duplicateRef = await r.model.findOne({ where: { referenceNo: payload.referenceNo } });
    if (duplicateRef) {
      const e = new Error('This correspondence reference number already exists.'); e.status = 409; throw e;
    }
    if (!payload.replyStatus) payload.replyStatus = payload.direction === 'inward' ? 'not_required' : 'awaiting_reply';
    if (!payload.followUpStatus) payload.followUpStatus = 'not_due';
    if (!payload.actionStatus) payload.actionStatus = 'pending';
    if (!payload.approvalStatus) payload.approvalStatus = 'not_required';
  }
  const row = await r.model.create({
    ...payload,
    ...flatColumns(r, payload),
    recordId,
    createdBy: req && req.imsRole
      ? req.imsRole
      : (payload.createdBy || (req && req.headers && req.headers['x-office-actor']) || 'system'),
    createdByName: payload.createdByName || (req && req.headers && req.headers['x-office-actor-name']) || 'SSF Admin',
  });
  await logAudit({ entityType: key, entityId: recordId, action: 'create', newValue: row.toJSON(), req });
  await grantRole(key, row);
  return row;
}

async function update(key, idOrRecordId, payload, req) {
  const r = getResource(key);
  const where = /^\d+$/.test(String(idOrRecordId)) ? { id: idOrRecordId } : { recordId: idOrRecordId };
  const row = await r.model.findOne({ where });
  if (!row) { const e = new Error('Record not found'); e.status = 404; throw e; }
  const before = row.toJSON();
  assertRequired(key, payload, true);
  applyRuleChecks(key, payload);
  Object.assign(row, payload, flatColumns(r, payload));
  row.updatedBy = (req && req.imsRole)
    || (req && req.headers && req.headers['x-office-actor'])
    || 'system';
  await row.save();
  await logAudit({ entityType: key, entityId: row.recordId, action: 'update', oldValue: before, newValue: row.toJSON(), req });
  return row;
}

async function archive(key, idOrRecordId, req, reason) {
  const r = getResource(key);
  const where = /^\d+$/.test(String(idOrRecordId)) ? { id: idOrRecordId } : { recordId: idOrRecordId };
  const row = await r.model.findOne({ where });
  if (!row) { const e = new Error('Record not found'); e.status = 404; throw e; }
  const before = row.toJSON();
  // SSF-POL-001 §18 and §28: approved minutes and passed resolutions are
  // institutional history. They are corrected by amendment, never by delete.
  const approvedMeeting = key === 'meetings' && (row.minutesStatus === 'approved' || (row.data && row.data.minutesStatus === 'approved'));
  const approvedResolution = key === 'resolutions' && ['approved', 'passed'].includes(String(row.status || '').toLowerCase());
  if (approvedMeeting || approvedResolution) {
    const e = new Error('Approved record cannot be deleted — raise an amendment/version instead (SSF-POL-001 §18, §28)');
    e.status = 409;
    throw e;
  }
  row.status = 'archived';
  await row.save();
  await logAudit({ entityType: key, entityId: row.recordId, action: 'archive', oldValue: before, newValue: { status: 'archived' }, reason, req });
  return row;
}

async function list(key, query = {}) {
  const r = getResource(key);
  const { Op } = require('sequelize');
  const where = {};
  if (query.status) where.status = query.status;
  else where.status = { [Op.ne]: 'archived' };
  // Inward / Outward register views filter the correspondence module by direction.
  if (query.direction && r.model.rawAttributes.direction) where.direction = query.direction;
  if (query.search) {
    where[Op.or] = [
      { [r.name]: { [Op.iLike]: '%' + query.search + '%' } },
      { recordId: { [Op.iLike]: '%' + query.search + '%' } },
    ];
  }
  const limit = Math.min(Number(query.limit) || 100, 500);
  const offset = Number(query.offset) || 0;
  const { rows, count } = await r.model.findAndCountAll({ where, limit, offset, order: [['id', 'DESC']] });
  return { records: rows, total: count };
}
async function getOne(key, idOrRecordId, withRelations = true) {
  const r = getResource(key);
  const where = /^\d+$/.test(String(idOrRecordId)) ? { id: idOrRecordId } : { recordId: idOrRecordId };
  const row = await r.model.findOne({ where });
  if (!row) return null;
  const out = row.toJSON();
  if (withRelations) out.relations = await relationsOf(key, row.recordId);
  return out;
}

module.exports = { RESOURCES, getResource, create, update, archive, list, getOne, findDuplicates, link, relationsOf };

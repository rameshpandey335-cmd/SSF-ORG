// Integration test: the official letter workflow — draft, issue, register entry,
// permanent reference numbers, amendment and cancellation.
//
// Runs the real routes, the real Sequelize models and the real audit trail
// against an in-memory Postgres (pg-mem). Nothing is mocked.
//
//   node backend_node/tests/letters.http.test.js
process.env.NODE_ENV = 'test';
process.env.ADMIN_PORTAL_TOKEN = 'test-token';

const { newDb } = require('pg-mem');
const mem = newDb();
mem.public.registerEnum('enum_Members_status', ['pending', 'changes_requested', 'approved', 'rejected']);
mem.public.registerEnum('enum_Members_paymentStatus', ['not_required', 'pending', 'paid', 'failed']);
mem.public.registerEnum('enum_Volunteers_status', ['pending', 'changes_requested', 'approved', 'rejected']);
mem.public.registerEnum('enum_Donors_paymentStatus', ['pending', 'paid', 'failed', 'offline']);
mem.public.registerEnum('enum_Donors_status', ['new', 'contacted', 'completed']);
mem.public.registerEnum('enum_Interests_interestType', ['movement', 'partner', 'volunteer', 'member', 'role']);
mem.public.registerEnum('enum_Interests_status', ['new', 'contacted', 'approved', 'rejected', 'closed']);
mem.public.registerEnum('enum_ContactMessages_status', ['new', 'contacted', 'closed']);
mem.public.registerEnum('enum_InternshipApplications_status', ['pending', 'reviewed', 'selected', 'completed', 'rejected']);
mem.public.registerEnum('enum_RoleDocuments_role', ['donor', 'intern', 'student', 'volunteer_teacher', 'skill_volunteer', 'ambassador']);
mem.public.registerEnum('enum_RoleDocuments_documentType', ['identity_card', 'certificate', 'joining_letter', 'completion_certificate', 'participation_certificate', 'training_certificate', 'appreciation_certificate', 'outstanding_contribution_certificate', 'partner_recognition']);
mem.public.registerEnum('enum_RoleDocuments_status', ['active', 'revoked', 'expired']);

mem.public.interceptQueries((sql) => {
  if (sql.includes('pg_enum') && /typname='enum_/.test(sql)) return [];
  if (/DROP TYPE IF EXISTS "public"\."enum_/.test(sql)) return [];
  if (/DECIMAL\(\d+,\s*\d+\)/.test(sql)) {
    mem.public.none(sql.replace(/DECIMAL\((\d+),\s*(\d+)\)/g, 'NUMERIC($1,$2)'));
    return [];
  }
  return null;
});

const pgAdapter = mem.adapters.createPg();
const realPgPath = require.resolve('pg');
require(realPgPath);
require.cache[realPgPath].exports = { ...require.cache[realPgPath].exports, Client: pgAdapter.Client, Pool: pgAdapter.Pool };

const express = require('express');
const { sequelize, models } = require('../models/ims');

let passed = 0; let failed = 0;
const ok = (label, cond, detail) => {
  if (cond) { passed++; console.log(`  ✓ ${label}`); }
  else { failed++; console.log(`  ✗ ${label}${detail ? ` — ${detail}` : ''}`); }
};

const draftPayload = (over = {}) => ({
  category: 'NOTICE',
  subject: 'Meeting notice',
  body: 'All members are informed that a meeting will be held.\n\nPlease attend.',
  toName: 'All Members',
  toOrg: 'Swastik Srijan Foundation Samiti',
  signatoryName: 'Amit Kumar Pandey',
  signatoryDesignation: 'Secretary',
  issueDate: '2026-11-29',
  letterDate: '2026-11-29',
  meetings: [
    { title: 'Annual General Meeting', kind: 'general_body', date: '2026-12-16', time: '15:00', venue: 'H.O., Dadar, Rewa' },
  ],
  ...over,
});

async function main() {
  await sequelize.sync();
  await models.ImsGovernanceRule.bulkCreate([
    { key: 'gb_notice_days', value: '15', recordId: 'RULE-1' },
    { key: 'mc_notice_days', value: '7', recordId: 'RULE-2' },
  ]);

  const app = express();
  app.use(express.json({ limit: '12mb' }));
  app.use('/api', require('../routes/imsRoutes'));
  const server = app.listen(0);
  const base = `http://127.0.0.1:${server.address().port}`;
  const auth = { Authorization: 'Bearer test-token', 'Content-Type': 'application/json', 'x-office-actor': 'swastiksrijan' };
  const post = (p, body) => fetch(base + p, { method: 'POST', headers: auth, body: JSON.stringify(body) });
  const put = (p, body) => fetch(base + p, { method: 'PUT', headers: auth, body: JSON.stringify(body) });
  const get = (p) => fetch(base + p, { headers: auth });
  const del = (p) => fetch(base + p, { method: 'DELETE', headers: auth });

  console.log('\nA draft is not an issued letter:');
  const created = await post('/api/ims/letters', draftPayload());
  const draft = await created.json();
  ok('the draft is saved', created.status === 201, `HTTP ${created.status} ${JSON.stringify(draft).slice(0, 120)}`);
  ok('it carries a permanent letter id', /^LTR-\d{4}-\d{4}$/.test(draft.recordId || ''), draft.recordId);
  ok('it is a draft', draft.status === 'draft', draft.status);
  ok('no reference number is burnt on a draft', !draft.data.referenceNo, String(draft.data.referenceNo));
  ok('nothing reached the correspondence register yet',
    (await models.ImsCommunication.count()) === 0);

  console.log('\nOnly our own upload URLs may be attached:');
  const foreign = await post(`/api/ims/letters/${draft.id}/issue`, { attachmentUrl: 'https://evil.example.com/x.pdf' });
  ok('a foreign attachment is refused', foreign.status === 400, `HTTP ${foreign.status}`);

  console.log('\nThe reference number is issued by the server:');
  const preview = await (await get('/api/ims/letters/next-reference?category=NOTICE&date=2026-11-29')).json();
  ok('the composer is told what the next number will be',
    preview.referenceNo === 'SSF/HO/NOTICE/2026-27/001', preview.referenceNo);
  const issued = await post(`/api/ims/letters/${draft.id}/issue`, { attachmentUrl: '/api/ims/correspondence/files/notice-001.pdf' });
  const issuedBody = await issued.json();
  ok('issuing succeeds', issued.status === 200, `HTTP ${issued.status} ${JSON.stringify(issuedBody).slice(0, 160)}`);
  ok('the number is exactly SSF/HO/NOTICE/2026-27/001',
    issuedBody.referenceNo === 'SSF/HO/NOTICE/2026-27/001', issuedBody.referenceNo);
  ok('the letter is now issued', issuedBody.document && issuedBody.document.status === 'issued');
  ok('the PDF is attached to the letter', issuedBody.document && issuedBody.document.fileUrl === '/api/ims/correspondence/files/notice-001.pdf');

  console.log('\nThe correspondence register entry appears by itself:');
  const comm = issuedBody.communication || {};
  ok('an outward entry was created', comm.direction === 'outward', comm.direction);
  ok('it carries the same reference number', comm.referenceNo === 'SSF/HO/NOTICE/2026-27/001', comm.referenceNo);
  ok('it records the subject', comm.subject === 'Meeting notice', comm.subject);
  ok('it records the recipient', /All Members/.test(comm.recipient || ''), comm.recipient);
  ok('it records the issuer and designation', comm.sender === 'Amit Kumar Pandey' && comm.senderDesignation === 'Secretary');
  ok('it holds the issued PDF', comm.attachmentUrl === '/api/ims/correspondence/files/notice-001.pdf', comm.attachmentUrl);
  ok('it waits for a reply', comm.replyStatus === 'awaiting_reply', comm.replyStatus);
  const register = await (await get('/api/ims/communications?direction=outward')).json();
  ok('the register lists it', (register.records || []).some((r) => r.referenceNo === 'SSF/HO/NOTICE/2026-27/001'));


  console.log('\nNumbers are never handed out twice:');
  const second = await (await post('/api/ims/letters', draftPayload({ subject: 'Second notice' }))).json();
  const secondIssue = await (await post(`/api/ims/letters/${second.id}/issue`, {})).json();
  ok('the second letter gets 002', secondIssue.referenceNo === 'SSF/HO/NOTICE/2026-27/002', secondIssue.referenceNo);

  // pg-mem has no row locks, so true concurrency is verified against Postgres in
  // the live check; here the sequence is exercised back to back.
  const batch = [];
  for (let i = 0; i < 5; i += 1) {
    const d = await (await post('/api/ims/letters', draftPayload({ subject: `Batch ${i}` }))).json();
    batch.push((await (await post(`/api/ims/letters/${d.id}/issue`, {})).json()).referenceNo);
  }
  ok('five more letters get five different numbers', new Set(batch).size === 5, batch.join(','));
  ok('the run continues without a gap',
    batch.join(',') === ['SSF/HO/NOTICE/2026-27/003', 'SSF/HO/NOTICE/2026-27/004', 'SSF/HO/NOTICE/2026-27/005', 'SSF/HO/NOTICE/2026-27/006', 'SSF/HO/NOTICE/2026-27/007'].join(','),
    batch.join(','));

  console.log('\nThe number is reserved before the PDF is printed:');
  const reservedDraft = await (await post('/api/ims/letters', draftPayload({ subject: 'Reserved number' }))).json();
  const firstReserve = await (await post(`/api/ims/letters/${reservedDraft.id}/reserve`, {})).json();
  ok('reserve hands out a number', /^SSF\/HO\/NOTICE\/2026-27\/\d{3}$/.test(firstReserve.referenceNo || ''), firstReserve.referenceNo);
  const secondReserve = await (await post(`/api/ims/letters/${reservedDraft.id}/reserve`, {})).json();
  ok('reserving twice keeps the same number', firstReserve.referenceNo === secondReserve.referenceNo, secondReserve.referenceNo);
  const issuedReserved = await (await post(`/api/ims/letters/${reservedDraft.id}/issue`, {})).json();
  ok('issue reuses the reserved number instead of allocating another',
    issuedReserved.referenceNo === firstReserve.referenceNo, issuedReserved.referenceNo);

  console.log('\nAn issued letter cannot be rewritten:');
  const edited = await put(`/api/ims/letters/${draft.id}`, { subject: 'Changed quietly' });
  ok('editing an issued letter is refused', edited.status === 409, `HTTP ${edited.status}`);
  ok('the issued text is unchanged',
    (await models.ImsDocument.findByPk(draft.id)).data.subject === 'Meeting notice');
  const amended = await post(`/api/ims/letters/${draft.id}/amend`, { data: { body: 'Corrected body.' } });
  const amendment = await amended.json();
  ok('an amendment opens a new draft version', amended.status === 201 && amendment.status === 'draft', `HTTP ${amended.status}`);
  ok('the new version points at the letter it supersedes', amendment.data.supersedesId === draft.id);
  const original = await models.ImsDocument.findByPk(draft.id);
  ok('the original stays in the file, marked superseded', original.status === 'superseded', original.status);

  console.log('\nCancelling keeps the paper trail:');
  const noReason = await post(`/api/ims/letters/${second.id}/cancel`, {});
  ok('a cancellation needs a reason', noReason.status === 400, `HTTP ${noReason.status}`);
  const cancelled = await post(`/api/ims/letters/${second.id}/cancel`, { reason: 'Meeting postponed' });
  const cancelledBody = await cancelled.json();
  ok('the letter is cancelled', cancelled.status === 200 && cancelledBody.status === 'cancelled', `HTTP ${cancelled.status}`);
  ok('the reason is kept', cancelledBody.data.cancelReason === 'Meeting postponed', cancelledBody.data.cancelReason);

  console.log('\nNotice-period warnings follow the rule book:');
  const agmOnly = await (await post('/api/ims/letters/check', {
    issueDate: '2026-11-29',
    meetings: [{ title: 'Annual General Meeting', kind: 'general_body', date: '2026-12-16' }],
  })).json();
  ok('a 17-day AGM notice is fine (rule: 15 days)', agmOnly.warnings.length === 0, JSON.stringify(agmOnly.warnings));
  const tight = await (await post('/api/ims/letters/check', {
    issueDate: '2026-11-29',
    meetings: [{ title: 'Organisational meeting', kind: 'committee', date: '2026-12-05' }],
  })).json();
  ok('a 6-day committee notice raises a warning', tight.warnings.length === 1 && tight.warnings[0].code === 'short_notice', JSON.stringify(tight.warnings));
  ok('the warning states the gap and the rule',
    tight.warnings[0] && tight.warnings[0].days === 6 && tight.warnings[0].required === 7,
    JSON.stringify(tight.warnings[0] || {}));

  console.log('\nEvery step is in the audit trail:');
  const trail = await models.ImsAuditTrail.findAll({ where: { entityType: 'documents' } });
  const actions = trail.map((t) => t.action);
  ok('create, issue, amend and cancel are all recorded',
    ['create', 'issue', 'amend', 'cancel'].every((x) => actions.includes(x)), actions.join(','));
  ok('the officer is named, not "system"',
    trail.some((t) => t.actor === 'swastiksrijan'), trail.map((t) => t.actor).join(','));

  console.log('\nBad input is refused before anything is written:');
  const noCategory = await post('/api/ims/letters', draftPayload({ category: 'SOMETHING' }));
  const noCategoryBody = await noCategory.json();
  ok('an unknown category falls back to LETTER, never crashes', noCategory.status === 201 && noCategoryBody.data.category === 'LETTER', `HTTP ${noCategory.status}`);
  const emptyDraft = await post('/api/ims/letters', { category: 'NOTICE' });
  ok('an empty draft is refused', emptyDraft.status === 400, `HTTP ${emptyDraft.status}`);
  const incomplete = await (await post('/api/ims/letters', draftPayload({ body: '' }))).json();
  const issueIncomplete = await post(`/api/ims/letters/${incomplete.id}/issue`, {});
  ok('a letter without a body cannot be issued', issueIncomplete.status === 400, `HTTP ${issueIncomplete.status}`);
  const noSignatory = await (await post('/api/ims/letters', draftPayload({ signatoryName: '', signatoryDesignation: '' }))).json();
  const issueNoSign = await post(`/api/ims/letters/${noSignatory.id}/issue`, {});
  ok('a letter without a signatory cannot be issued', issueNoSign.status === 400, `HTTP ${issueNoSign.status}`);

  console.log('\nDatabase-stored PDFs are accepted as attachments:');
  const dbLetter = await (await post('/api/ims/letters', draftPayload({ subject: 'Stored in the database' }))).json();
  const dbIssue = await post(`/api/ims/letters/${dbLetter.id}/issue`, { attachmentUrl: '/api/files/correspondence-1795962214235-5afc642a9d36' });
  const dbBody = await dbIssue.json();
  ok('a /api/files/ attachment is accepted', dbIssue.status === 200, `HTTP ${dbIssue.status} ${JSON.stringify(dbBody).slice(0, 120)}`);
  ok('it is stored on the register entry',
    (dbBody.communication || {}).attachmentUrl === '/api/files/correspondence-1795962214235-5afc642a9d36',
    String((dbBody.communication || {}).attachmentUrl));

  console.log('\nA draft can be deleted, an issued letter cannot:');
  const throwaway = await (await post('/api/ims/letters', draftPayload({ subject: 'Throwaway draft' }))).json();
  const delDraft = await del(`/api/ims/letters/${throwaway.id}`);
  const delDraftBody = await delDraft.json();
  ok('a draft is removed outright', delDraft.status === 200 && delDraftBody.deleted === true, `HTTP ${delDraft.status}`);
  const goneDraft = await get(`/api/ims/letters/${throwaway.id}`);
  ok('the deleted draft is really gone', goneDraft.status === 404, `HTTP ${goneDraft.status}`);
  const delIssued = await del(`/api/ims/letters/${draft.id}`);
  ok('an issued letter is never deleted', delIssued.status === 409, `HTTP ${delIssued.status}`);
  const afterDelete = await (await get('/api/ims/letters?limit=200')).json();
  ok('the issued letter is still on the register',
    (afterDelete.records || []).some((x) => x.id === draft.id), 'missing from the register');

  server.close();
  await sequelize.close();
  console.log(`\n${failed ? '✗' : '✓'} ${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
}

main().catch((e) => { console.error(e); process.exit(1); });

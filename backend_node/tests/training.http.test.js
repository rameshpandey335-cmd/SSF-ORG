// Integration test: the financial-literacy training registration.
// Real route, real Sequelize model, in-memory Postgres (pg-mem). Nothing mocked.
//
//   node backend_node/tests/training.http.test.js
process.env.NODE_ENV = 'test';
process.env.ADMIN_PORTAL_TOKEN = 'test-token';

const { newDb } = require('pg-mem');
const mem = newDb();
mem.public.interceptQueries((sql) => {
  if (sql.includes('pg_enum') && /typname='enum_/.test(sql)) return [];
  if (/DROP TYPE IF EXISTS "public"\."enum_/.test(sql)) return [];
  return null;
});
const pgAdapter = mem.adapters.createPg();
const realPgPath = require.resolve('pg');
require(realPgPath);
require.cache[realPgPath].exports = { ...require.cache[realPgPath].exports, Client: pgAdapter.Client, Pool: pgAdapter.Pool };

const express = require('express');
const sequelize = require('../config/database');
const TrainingRegistration = require('../models/TrainingRegistration');
const TRAINING = require('../config/training');

let passed = 0; let failed = 0;
const ok = (label, cond, detail) => {
  if (cond) { passed++; console.log(`  ✓ ${label}`); }
  else { failed++; console.log(`  ✗ ${label}${detail ? ` — ${detail}` : ''}`); }
};

const person = (over = {}) => ({
  fullName: 'Sunita Verma',
  mobile: '9876543210',
  email: 'sunita@example.com',
  city: 'Rewa',
  state: 'Madhya Pradesh',
  participantGroup: 'women',
  language: 'हिन्दी',
  organisation: '',
  message: 'मुझे बचत और निवेश की जानकारी चाहिए।',
  consent: true,
  source: 'instagram-2026-12-01',
  ...over,
});

async function main() {
  await sequelize.sync();
  const app = express();
  app.use(express.json());
  app.use('/api', require('../routes/trainingRegistrationRoutes'));
  const server = app.listen(0);
  const base = `http://127.0.0.1:${server.address().port}`;
  const admin = { Authorization: 'Bearer test-token', 'Content-Type': 'application/json' };
  const post = (p, body, headers = { 'Content-Type': 'application/json' }) => fetch(base + p, { method: 'POST', headers, body: JSON.stringify(body) });
  const patch = (p, body) => fetch(base + p, { method: 'PATCH', headers: admin, body: JSON.stringify(body) });
  const get = (p, headers = admin) => fetch(base + p, { headers });

  console.log('\nThe form starts closed:');
  const status = await (await get('/api/training/status', {})).json();
  ok('the status endpoint answers without a token', status.open === false, JSON.stringify(status).slice(0, 80));
  ok('it publishes the six participant groups from the poster', status.groups.length === 6, String(status.groups && status.groups.length));
  const closed = await post('/api/training/register', person());
  ok('a closed form refuses the submission', closed.status === 503, `HTTP ${closed.status}`);
  ok('the refusal carries a machine code', (await closed.json()).code === 'TRAINING_CLOSED');

  console.log('\nOpening the switch lets people register:');
  TRAINING.open = true;
  const created = await post('/api/training/register', person());
  const body = await created.json();
  ok('the registration is saved', created.status === 201, `HTTP ${created.status} ${JSON.stringify(body).slice(0, 120)}`);
  ok('it gets a permanent registration number', /^SSF-FL-\d{4}-0001$/.test(body.registration && body.registration.registrationNo), body.registration && body.registration.registrationNo);
  ok('it starts as a new lead', body.registration && body.registration.status === 'new');
  ok('the mobile number is kept as ten digits', body.registration && body.registration.mobile === '9876543210', body.registration && body.registration.mobile);

  console.log('\nBad input is refused before it reaches the register:');
  ok('a short mobile number is refused', (await post('/api/training/register', person({ mobile: '12345' }))).status === 400);
  ok('an unknown group is refused', (await post('/api/training/register', person({ participantGroup: 'alien' }))).status === 400);
  ok('registration without consent is refused', (await post('/api/training/register', person({ mobile: '9876500011', consent: false }))).status === 400);

  console.log('\nThe same person does not fill the register twice:');
  const repeat = await post('/api/training/register', person({ fullName: 'Sunita V' }));
  const repeatBody = await repeat.json();
  ok('the repeat is reported, not duplicated', repeatBody.status === 'already-registered', JSON.stringify(repeatBody).slice(0, 100));
  ok('the register still holds one row', (await TrainingRegistration.count()) === 1);

  console.log('\nThe IMS inbox is private and counts by group:');
  ok('without a token the inbox is closed', (await get('/api/admin/training-registrations', {})).status === 401);
  const inbox = await (await get('/api/admin/training-registrations')).json();
  ok('the office bearer sees the lead', inbox.total === 1, String(inbox.total));
  ok('group-wise count is ready for the SEBI report', inbox.byGroup.women === 1, JSON.stringify(inbox.byGroup));
  ok('city-wise count is ready too', inbox.byCity.Rewa === 1, JSON.stringify(inbox.byCity));
  ok('the switch state is reported', inbox.open === true);

  console.log('\nA lead can be moved along:');
  const id = inbox.records[0].id;
  const moved = await patch(`/api/admin/training-registrations/${id}`, { status: 'contacted', note: 'Called, will attend the Rewa batch.' });
  const movedBody = await moved.json();
  ok('the status changes', moved.status === 200 && movedBody.registration.status === 'contacted', `HTTP ${moved.status}`);
  ok('the note is stored', movedBody.registration.note.includes('Rewa batch'));
  ok('an unknown status is refused', (await patch(`/api/admin/training-registrations/${id}`, { status: 'whatever' })).status === 400);

  server.close();
  await sequelize.close();
  console.log(`\n${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
}

main().catch((error) => { console.error(error); process.exit(1); });

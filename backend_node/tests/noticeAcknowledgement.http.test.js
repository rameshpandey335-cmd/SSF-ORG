// Integration test: a notice reminder can only clear when the notice carries an
// acknowledgement — and the register must be able to record it.
//
//   node backend_node/tests/noticeAcknowledgement.http.test.js
process.env.NODE_ENV = 'test';
process.env.ADMIN_PORTAL_TOKEN = 'test-token';

const { newDb } = require('pg-mem');
const mem = newDb();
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
const { Op } = require('sequelize');
const { sequelize, models } = require('../models/ims');

let passed = 0; let failed = 0;
const ok = (label, cond, detail) => {
  if (cond) { passed++; console.log(`  ✓ ${label}`); }
  else { failed++; console.log(`  ✗ ${label}${detail ? ` — ${detail}` : ''}`); }
};

async function main() {
  await sequelize.sync();
  const app = express();
  app.use(express.json());
  app.use('/api', require('../routes/imsRoutes'));
  const server = app.listen(0);
  const base = `http://127.0.0.1:${server.address().port}`;
  const auth = { Authorization: 'Bearer test-token', 'Content-Type': 'application/json', 'x-office-actor': 'swastiksrijan' };
  const post = (p, body) => fetch(base + p, { method: 'POST', headers: auth, body: JSON.stringify(body) });
  const patch = (p, body) => fetch(base + p, { method: 'PUT', headers: auth, body: JSON.stringify(body) });
  const get = (p) => fetch(base + p, { headers: auth });

  console.log('\nA notice with no acknowledgement is what the reminder chases:');
  const created = await post('/api/ims/notices', {
    noticeType: 'Meeting',
    subject: 'Annual General Meeting notice',
    body: 'All members are informed that the annual general meeting will be held.',
  });
  const notice = await created.json();
  ok('the notice is saved', created.status === 201, `HTTP ${created.status} ${JSON.stringify(notice).slice(0, 120)}`);
  const unacknowledged = await models.ImsNotice.count({
    where: { [Op.or]: [{ acknowledgement: { [Op.is]: null } }, { acknowledgement: '' }] },
  });
  ok('the reminder sees it as unanswered', unacknowledged === 1, String(unacknowledged));

  console.log('\nThe register can now record the acknowledgement:');
  const acked = await patch(`/api/ims/notices/${notice.id}`, {
    acknowledgement: 'Acknowledged by swastiksrijan on 30 Nov 2026, 7:10 pm',
  });
  const ackedBody = await acked.json();
  ok('the acknowledgement is accepted', acked.status === 200, `HTTP ${acked.status} ${JSON.stringify(ackedBody).slice(0, 120)}`);
  const storedText = String(ackedBody.acknowledgement || (ackedBody.data && ackedBody.data.acknowledgement) || '');
  ok('it is stored on the notice', storedText.includes('Acknowledged by swastiksrijan'), storedText.slice(0, 80));

  console.log('\nAnd the reminder stops chasing it:');
  const stillOpen = await models.ImsNotice.count({
    where: { [Op.or]: [{ acknowledgement: { [Op.is]: null } }, { acknowledgement: '' }] },
  });
  ok('the notice is no longer unanswered', stillOpen === 0, String(stillOpen));

  console.log('\nThe notice is still in the register, with its text:');
  const listed = await (await get('/api/ims/notices?limit=10')).json();
  ok('the register keeps the record', (listed.records || []).length === 1);
  ok('the text is untouched', (listed.records[0].subject || '') === 'Annual General Meeting notice');

  server.close();
  await sequelize.close();
  console.log(`\n${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
}

main().catch((error) => { console.error(error); process.exit(1); });

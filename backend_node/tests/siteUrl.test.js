// Unit test: every link we put in outgoing mail points at the canonical .org
// site, so an admin who signs in on .org is not sent to the legacy .in host
// where the session does not exist.
//
//   node backend_node/tests/siteUrl.test.js
const assert = require('node:assert/strict');
const { canonicalSiteUrl, appBaseUrl, absoluteLink, CANONICAL_ORIGIN } = require('../services/siteUrl');

let passed = 0;
const ok = (label, actual, expected) => {
  assert.equal(actual, expected, `${label}: got ${actual}, expected ${expected}`);
  passed++;
  console.log(`  ✓ ${label}`);
};

ok('unset falls back to the canonical site', canonicalSiteUrl(), CANONICAL_ORIGIN);
ok('the legacy .in alias is rewritten to .org', canonicalSiteUrl('https://swastiksrijan.in'), CANONICAL_ORIGIN);
ok('the www .in alias is rewritten too', canonicalSiteUrl('https://www.swastiksrijan.in'), CANONICAL_ORIGIN);
ok(
  'a path and query survive the rewrite',
  canonicalSiteUrl('https://swastiksrijan.in/ims/r/notices?open=NTC-000001'),
  'https://swastiksrijan.org/ims/r/notices?open=NTC-000001',
);
ok('the canonical host is left alone', canonicalSiteUrl('https://swastiksrijan.org'), CANONICAL_ORIGIN);
ok('a trailing slash is removed', canonicalSiteUrl('https://swastiksrijan.org/'), CANONICAL_ORIGIN);
ok('local development is preserved', canonicalSiteUrl('http://localhost:5173'), 'http://localhost:5173');
ok('garbage falls back to the canonical site', canonicalSiteUrl('not a url'), CANONICAL_ORIGIN);

ok(
  'a reminder path is opened on .org even when APP_BASE_URL names .in',
  absoluteLink('/ims/r/notices?open=NTC-000001', 'https://swastiksrijan.in'),
  'https://swastiksrijan.org/ims/r/notices?open=NTC-000001',
);
ok(
  'an absolute .in link is rewritten',
  absoluteLink('https://swastiksrijan.in/ims/r/notices?open=NTC-000001', 'https://swastiksrijan.org'),
  'https://swastiksrijan.org/ims/r/notices?open=NTC-000001',
);
ok(
  'an empty link falls back to the site root',
  absoluteLink('', 'https://swastiksrijan.in'),
  CANONICAL_ORIGIN,
);

process.env.APP_BASE_URL = 'https://swastiksrijan.in';
ok('appBaseUrl rewrites a stale APP_BASE_URL', appBaseUrl(), CANONICAL_ORIGIN);
delete process.env.APP_BASE_URL;

console.log(`\n${passed} checks passed`);

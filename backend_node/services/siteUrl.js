// Canonical public address used in links we send out.
//
// The admin session lives in localStorage, which is scoped to the origin the
// office signed in on. swastiksrijan.in is a legacy alias served by an old
// deployment, so a reminder opened there has no session and the API replies
// "Unauthorized SSF-IMS access". Links therefore always carry the .org host,
// even when a deployment still has APP_BASE_URL pointing at the alias.
const CANONICAL_ORIGIN = 'https://swastiksrijan.org';
const LEGACY_HOST = /^(?:www\.)?swastiksrijan\.in$/i;

function canonicalSiteUrl(value, fallback = CANONICAL_ORIGIN) {
  const raw = String(value || '').trim();
  let url;
  try {
    url = new URL(raw || fallback);
  } catch {
    return fallback;
  }
  if (LEGACY_HOST.test(url.hostname)) url.hostname = 'swastiksrijan.org';
  const path = url.pathname.replace(/\/+$/, '');
  return `${url.origin}${path}${url.search}${url.hash}`;
}

function appBaseUrl(configured = process.env.APP_BASE_URL) {
  return canonicalSiteUrl(configured);
}

function absoluteLink(link, configured = process.env.APP_BASE_URL) {
  if (!link) return appBaseUrl(configured);
  return /^https?:/i.test(link) ? canonicalSiteUrl(link) : appBaseUrl(configured) + link;
}

module.exports = { canonicalSiteUrl, appBaseUrl, absoluteLink, CANONICAL_ORIGIN, LEGACY_HOST };

// swastiksrijan.in is a legacy deployment. The admin session is stored per
// origin, so an old reminder link opened there fails with "Unauthorized
// SSF-IMS access". Send the visitor to the canonical .org site instead.
const LEGACY_HOST = /^(?:www\.)?swastiksrijan\.in$/i;

if (typeof window !== 'undefined' && LEGACY_HOST.test(window.location.hostname)) {
  const { pathname, search, hash } = window.location;
  window.location.replace(`https://swastiksrijan.org${pathname}${search}${hash}`);
}

export default LEGACY_HOST;

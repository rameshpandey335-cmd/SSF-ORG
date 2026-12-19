import teamMembers from '../data/teamData';

const normalize = (value) =>
  String(value || '')
    .toLowerCase()
    .replace(/\b(mr|mrs|ms|miss|dr|shri|smt|prof|adv)\.?\b/g, ' ')
    .replace(/[^a-z\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

// The team page already holds an approved photograph for every listed office
// bearer, so an ID card can use it instead of asking for a second upload.
export const teamProfileFor = (name) => {
  const target = normalize(name);
  if (!target) return null;
  const tokens = target.split(' ').filter(Boolean);
  if (!tokens.length) return null;
  const match = teamMembers.find((member) => {
    const candidate = normalize(member.name);
    if (!candidate) return false;
    const other = candidate.split(' ').filter(Boolean);
    const [shorter, longer] = tokens.length <= other.length ? [tokens, other] : [other, tokens];
    return shorter.every((token) => longer.includes(token));
  });
  return match || null;
};

export const teamPhotoFor = (name) => teamProfileFor(name)?.img || null;

export const teamLocationFor = (name) => teamProfileFor(name)?.location || null;

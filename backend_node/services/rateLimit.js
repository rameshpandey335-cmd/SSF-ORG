// Small in-memory throttle. One Render instance runs this service, so a Map is
// enough; the goal is to stop password guessing and form spam, not to rate-limit
// the whole API.
const buckets = new Map();

setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of buckets) if (entry.resetAt <= now) buckets.delete(key);
}, 60000).unref?.();

function createLimiter({ windowMs, max, name, message }) {
  return function limiter(req, res, next) {
    const ip = req.ip || req.connection?.remoteAddress || 'unknown';
    const key = `${name}:${ip}`;
    const now = Date.now();
    let entry = buckets.get(key);
    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      buckets.set(key, entry);
    }
    entry.count += 1;
    const remaining = Math.max(0, max - entry.count);
    res.setHeader('X-RateLimit-Limit', String(max));
    res.setHeader('X-RateLimit-Remaining', String(remaining));
    if (entry.count > max) {
      const retryAfter = Math.ceil((entry.resetAt - now) / 1000);
      res.setHeader('Retry-After', String(retryAfter));
      return res.status(429).json({
        status: 'error',
        code: 'TOO_MANY_REQUESTS',
        message: message || `Too many attempts. Please try again in ${Math.ceil(retryAfter / 60)} minute(s).`,
      });
    }
    return next();
  };
}

module.exports = { createLimiter };

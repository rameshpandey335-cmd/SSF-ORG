// Static host for the built SPA, used by Render (npm start).
// Vercel keeps serving the same dist/ through its own CDN.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, extname, normalize } from 'node:path';

const DIST = new URL('./dist/', import.meta.url).pathname;
const PORT = Number(process.env.PORT || 10000);
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.woff': 'font/woff',
  '.ttf': 'font/ttf', '.pdf': 'application/pdf', '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8', '.webmanifest': 'application/manifest+json',
};

const send = (res, code, body, type = 'text/plain; charset=utf-8') => {
  res.writeHead(code, { 'Content-Type': type, 'Cache-Control': code === 200 ? 'public, max-age=300' : 'no-store' });
  res.end(body);
};

createServer(async (req, res) => {
  const url = decodeURIComponent((req.url || '/').split('?')[0]);
  const rel = normalize(url).replace(/^(\.\.[/\\])+/, '').replace(/^\/+/, '');
  for (const candidate of [join(DIST, rel), join(DIST, rel, 'index.html'), join(DIST, `${rel}.html`)]) {
    try {
      const info = await stat(candidate);
      if (info.isFile()) return send(res, 200, await readFile(candidate), TYPES[extname(candidate)] || 'application/octet-stream');
    } catch { /* try the next candidate */ }
  }
  try {
    return send(res, 200, await readFile(join(DIST, 'index.html')), TYPES['.html']);
  } catch {
    return send(res, 503, 'Build output missing — run npm run build.');
  }
}).listen(PORT, () => console.log(`SSF-ORG serving dist on :${PORT}`));

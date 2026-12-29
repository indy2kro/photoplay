// Local preview only, on this computer. The site stands in the same folder as later on the server (baseUrl). Usage: node scripts/serve.mjs [folder] [port]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { MOUNT, conf } from '../src/engine/lang.mjs';
const root = path.resolve(process.argv[2] || conf.outputDir || 'site'), port = +(process.argv[3] || 4321);
const T = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.avif': 'image/avif', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon' };
http.createServer((q, r) => {
  const no = (c, t) => { r.writeHead(c); r.end(t); }; if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(q.headers.host || '')) return no(403, 'Only for this computer'); /* other websites cannot read the preview under a name of their own */ let u; try { u = decodeURIComponent(new URL(q.url, 'http://x').pathname); } catch { return no(400, 'Bad address'); }
  if (u === '/' && MOUNT !== '/') { r.writeHead(302, { location: MOUNT }); return r.end(); } if (!u.startsWith(MOUNT) || u.includes('\0')) return no(404, 'Not found');
  let f = path.join(root, u.slice(MOUNT.length)); if (u.endsWith('/')) f = path.join(f, 'index.html');
  if (!f.startsWith(root + path.sep)) return no(403, 'Forbidden');
  fs.readFile(f, (e, b) => { if (e) return no(404, 'Not found'); r.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-cache' }); r.end(b); });
}).on('error', e => { console.error(e.code === 'EADDRINUSE' ? `Port ${port} is in use. Perhaps the preview is already running: http://localhost:${port}${MOUNT}` : e.message); process.exit(1); }).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}${MOUNT}`));

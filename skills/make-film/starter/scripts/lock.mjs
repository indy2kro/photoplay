/* Films with a password: `locked: true` in the film file. Used by build.mjs and by the tools that open a film.
   A static website cannot ask for a password: whoever knows the address of a photo gets the file. So the whole film is encrypted here, page, pictures and music (AES-256-GCM, the key comes from the password with PBKDF2), and the browser of the visitor decrypts it (src/engine/unlock.js).
   The passwords are in passwords.json. A missing one is made up. The same film and password give the same files, so only what changed is uploaded again. */
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { UI } from '../src/engine/lang.mjs';
const FILE = 'passwords.json', ROUNDS = 600000, LETTERS = 'abcdefghjkmnpqrstuvwxyz23456789', keys = new Map();
const all = () => fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : {};
/* the end of the address, with the password. Empty for a film that the last build did not lock */
export const hashOf = id => fs.existsSync(`build/locked/${id}/list.json`) ? `#${new URLSearchParams({ p: password(id) })}` : '';
export function password(id) { const P = all(); if (P[id] !== undefined) { if (typeof P[id] !== 'string' || P[id].trim() !== P[id] || P[id].length < 8) throw new Error(`${id}: the password in ${FILE} needs at least 8 characters, without spaces at the ends. Anybody can download the encrypted film and try passwords on it, so a long one is better`); return P[id]; }
  P[id] = Array.from({ length: 16 }, () => LETTERS[crypto.randomInt(LETTERS.length)]).join(''); fs.writeFileSync(FILE, JSON.stringify(P, null, 2) + '\n'); console.log(`${id}: made a password, it is in ${FILE}. Keep that file: with another password the old links stop working`);
  if (fs.existsSync('.gitignore')) { const g = fs.readFileSync('.gitignore', 'utf8'); if (!g.split(/\r?\n/).includes(`/${FILE}`)) fs.writeFileSync('.gitignore', `${g.replace(/\n?$/, '\n')}/${FILE}\n`); } return P[id]; }
const keyOf = (id, slug) => { const p = password(id), k = `${slug}\0${p}`; if (!keys.has(k)) { const key = crypto.pbkdf2Sync(p, slug, ROUNDS, 32, 'sha256'); keys.set(k, { key, iv: crypto.createHmac('sha256', key).update('iv').digest(), id: crypto.createHmac('sha256', key).update('id').digest('hex').slice(0, 16) }); } return keys.get(k); };
/* the iv depends on the name and the content: never the same one for two different texts, and always the same file for the same text */
const seal = (k, name, b) => { const iv = crypto.createHmac('sha256', k.iv).update(`${name}\0`).update(b).digest().subarray(0, 12), c = crypto.createCipheriv('aes-256-gcm', k.key, iv); c.setAAD(Buffer.from(name)); return Buffer.concat([iv, c.update(b), c.final(), c.getAuthTag()]); };
const sha = b => crypto.createHash('sha1').update(b).digest('hex');
/* the pictures and the music of a film: { path: [sha1, where] } -> the same list with encrypted files. The link preview and the icon are drawn from the film, so they stay at home. What nobody needs any more goes out of the cache */
export function lockFiles(id, slug, files) { const k = keyOf(id, slug), dir = `build/locked/${id}`, listed = `${dir}/list.json`, last = fs.existsSync(listed) ? JSON.parse(fs.readFileSync(listed, 'utf8')) : {}, old = last.key === k.id ? last.files : {}, now = {}, out = {}; fs.mkdirSync(dir, { recursive: true });
  for (const [name, [h, from]] of Object.entries(files)) { if (!/\.(avif|webp|mp3)$/.test(name)) continue; const to = `${dir}/${name.replaceAll('/', '_')}.bin`, was = old[name]; if (was?.[0] === h && fs.existsSync(to)) now[name] = was; else { const b = seal(k, name, fs.readFileSync(from)); fs.writeFileSync(to, b); now[name] = [h, sha(b)]; } out[`${name}.bin`] = [now[name][1], to]; }
  const keep = new Set(Object.values(out).map(([, f]) => path.basename(f))); for (const f of fs.readdirSync(dir)) if (f.endsWith('.bin') && !keep.has(f)) fs.rmSync(`${dir}/${f}`); fs.writeFileSync(listed, JSON.stringify({ key: k.id, files: now })); return out; }
/* a finished page -> the door, with the encrypted page in it. Nothing in the door says what the film is about */
const esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`), WORDS = ['lockHttps', 'lockWrong'];
export function lockPage(id, slug, html, { lang, base, ver }) { const u = UI[lang], name = `page ${lang}`, data = { salt: slug, rounds: ROUNDS, name, dir: `${base}t/${slug}/`, ver, ui: Object.fromEntries(WORDS.map(w => [w, u[w]])), film: seal(keyOf(id, slug), name, Buffer.from(html)).toString('base64') };
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex,nofollow,noarchive,noimageindex">
<meta name="referrer" content="no-referrer">
<meta name="theme-color" content="#16211f">
<title>${esc(u.locked)}</title>
<meta property="og:title" content="${esc(u.locked)}">
<link rel="icon" type="image/png" sizes="96x96" href="${base}icon.png">
<style>*{box-sizing:border-box;margin:0}body{min-height:100vh;min-height:100dvh;display:grid;place-items:center;padding:24px;background:#16211f;color:#f3efe4;font:18px/1.5 system-ui,sans-serif}form{display:grid;gap:14px;width:min(100%,340px);text-align:center}form[hidden]{display:none}h1{font-size:26px;line-height:1.25}label{display:grid;gap:6px;text-align:left;font-size:16px}input,button{font:inherit;min-height:48px;border-radius:10px;border:2px solid #f3efe4;padding:8px 14px;width:100%}input{background:#0d1513;color:inherit}button{background:#f3efe4;color:#16211f;font-weight:600;cursor:pointer}:focus-visible{outline:3px solid #ffb84d;outline-offset:2px}.busy{opacity:.55}#note{min-height:1.5em;color:#ffc9a3}</style>
</head>
<body>
<form hidden><h1>${esc(u.locked)}</h1><label>${esc(u.lockAsk)}<input type="password" name="password" autocomplete="current-password" autocapitalize="off" autocorrect="off" spellcheck="false" required></label><button>${esc(u.lockOpen)}</button><p id="note" role="alert"></p></form>
<noscript><p>${esc(u.nojs)}</p></noscript>
<script type="application/json" id="door">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>
<script>${fs.readFileSync('src/engine/unlock.js', 'utf8').replaceAll('\r\n', '\n').replaceAll('</', '<\\/')}</script>
</body>
</html>
`; }

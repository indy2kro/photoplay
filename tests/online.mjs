// Tests `npm run online` without an account: a stand-in plays Cloudflare. Usage: node tests/online.mjs <project with a built website>
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import http from 'node:http'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const me = fileURLToPath(import.meta.url);
if (process.env.STAND_IN) { // called as wrangler: keeps projects and uploads in a folder
  const D = process.env.STAND_IN, S = `${D}/state.json`, s = JSON.parse(fs.readFileSync(S, 'utf8')), a = process.argv.slice(2), save = () => fs.writeFileSync(S, JSON.stringify(s)), opt = k => a[a.indexOf(k) + 1], no = m => { console.error(m); process.exit(1); }; s.calls.push(a.join(' ')); save();
  if (a[0] === 'whoami') { console.log(JSON.stringify(s.in ? { loggedIn: true, email: 'a@example.org', accounts: [{ name: 'A', id: 'acc1' }] } : { loggedIn: false })); process.exit(s.in ? 0 : 1); }
  if (a[0] === 'login') { s.in = true; save(); process.exit(0); }
  const [, k, v] = a; if (process.env.CLOUDFLARE_ACCOUNT_ID !== 'acc1') no('no account');
  if (k === 'project' && v === 'create') { if (a[3] === 'taken') no('A project with this name already exists'); if (!a.includes('--force')) no('went to Workers'); s.project = a[3]; save(); console.log(`✨ Successfully created the '${a[3]}' project. It will be available at http://localhost:${process.env.STAND_PORT}/ once you create your first deployment.`); }
  else if (k === 'project' && v === 'delete') { s.project = null; s.ups = []; save(); }
  else if (k === 'deploy') { if (s.fail) no('upload broken'); if (opt('--project-name') !== s.project) no('no such project'); const id = `up${++s.n}`; fs.cpSync(v, `${D}/${id}`, { recursive: true }); s.ups.unshift(id); save(); if (s.late) no('connection lost'); fs.appendFileSync(process.env.WRANGLER_OUTPUT_FILE_PATH, `${JSON.stringify({ type: 'wrangler-session' })}\n${JSON.stringify({ type: 'pages-deploy', deployment_id: id })}\n`); }
  else if (k === 'deployment' && v === 'list') console.log(JSON.stringify(s.ups.map(Id => ({ Id, Deployment: `https://${Id}.example` })), null, 2));
  else if (k === 'deployment' && v === 'delete') { if (s.stuck) no('cannot delete'); if (a[3] === s.ups[0]) no('this one is live'); s.ups = s.ups.filter(u => u !== a[3]); save(); } else no(`unknown: ${a.join(' ')}`);
  process.exit(0);
}
const P = path.resolve(process.argv[2]), D = fs.mkdtempSync(path.join(os.tmpdir(), 'online-')), S = `${D}/state.json`, st = () => JSON.parse(fs.readFileSync(S, 'utf8')), put = o => fs.writeFileSync(S, JSON.stringify({ ...st(), ...o })), f = n => path.join(P, n), conf = () => JSON.parse(fs.readFileSync(f('photoplay.config.json'), 'utf8')); fs.writeFileSync(S, JSON.stringify({ in: false, project: null, ups: [], n: 0, calls: [] }));
/* answers like Cloudflare Pages: first the rules in _redirects, then the files, then what somebody opened before (kept for a week, also after it was removed), then 404.html, and the front page if that is missing */
const before = new Map();
const srv = http.createServer((q, r) => { const up = st().ups[0], u = decodeURIComponent(new URL(q.url, 'http://x').pathname), at = p => path.join(D, up || 'none', p), file = at(u.endsWith('/') ? `${u}index.html` : u); if (!up) { r.writeHead(522); return r.end(); } const rule = fs.existsSync(at('_redirects')) && fs.readFileSync(at('_redirects'), 'utf8').split('\n').filter(Boolean).map(l => l.split(' ')).find(([p]) => p.endsWith('*') ? u.startsWith(p.slice(0, -1)) : p === u); if (rule) { r.writeHead(+rule[2], { location: rule[1] }); return r.end(); }
  if (fs.existsSync(file) && fs.statSync(file).isFile()) { const b = fs.readFileSync(file); before.set(q.url, b); return r.end(b); } if (before.has(q.url)) return r.end(before.get(q.url)); const n = at('404.html'); if (fs.existsSync(n)) { r.writeHead(404); return r.end(fs.readFileSync(n)); } r.end(fs.readFileSync(at('index.html'))); });
await new Promise(ok => srv.listen(0, ok)); const PORT = srv.address().port, H = `http://localhost:${PORT}/`;
const node = (a, env = {}) => new Promise(ok => { const p = spawn(process.execPath, a, { cwd: P, env: { ...process.env, ...env } }); let out = ''; p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d); p.on('close', code => ok({ code, out })); }), online = (...a) => node(['scripts/online.mjs', ...a], { PHOTOPLAY_WRANGLER: me, STAND_IN: D, STAND_PORT: PORT });
const keep = Object.fromEntries(['photoplay.config.json', 'online.json', 'uploaded-manifest.json', 'DEPLOY.md'].map(n => [n, fs.existsSync(f(n)) ? fs.readFileSync(f(n)) : null])); let bad = 0; const is = (t, c, more = '') => { console.log(`${c ? 'ok ' : 'NOT'} ${t}${c ? '' : `\n${more}`}`); if (!c) bad++; };
try {
  let r = await online(); is('without a word nothing is uploaded', r.code === 0 && /Nothing was uploaded/.test(r.out) && !st().calls.length, r.out);
  r = await online('yes'); is('the first time a name is needed', r.code === 1 && /Choose a name/.test(r.out), r.out);
  r = await online('yes', 'My Films'); is('a wrong name is refused', r.code === 1 && /cannot be an address/.test(r.out), r.out);
  r = await online('yes', 'demo'); is('not signed in: stops, changes nothing', r.code === 1 && /login/.test(r.out) && !fs.existsSync(f('online.json')) && /4321/.test(conf().baseUrl), r.out);
  r = await online('login'); is('sign in, with few rights', r.code === 0 && st().calls.includes('login --scopes account:read user:read pages:write'), r.out);
  r = await online('yes', 'taken'); is('a name that is taken: stops, changes nothing', r.code === 1 && !fs.existsSync(f('online.json')) && /4321/.test(conf().baseUrl) && !st().ups.length, r.out);
  const photo = f('site/holiday.jpg'); fs.writeFileSync(photo, 'x'); r = await online('yes', 'demo'); fs.rmSync(photo); is('a photo that is not part of a film stops it', r.code === 1 && /holiday\.jpg/.test(r.out) && !st().ups.length, r.out);
  r = await online('yes', 'demo'); is('goes online', r.code === 0 && /Online and complete/.test(r.out) && st().ups.length === 1 && conf().baseUrl === H && conf().server === 'cloudflare', r.out);
  is('the git texts of the user are not sent', st().calls.some(c => c.startsWith('pages deploy') && c.includes('--commit-message films')));
  const html = await (await fetch(H)).text(); is('the previews have the new address', html.includes(H) && !html.includes('4321'), html.slice(0, 600)); is('a wrong address does not show the films', (await fetch(`${H}t/nothing/`)).status === 404);
  r = await online('yes'); is('again: the earlier upload is deleted', r.code === 0 && st().ups.length === 1 && st().n === 2, r.out);
  const page = `t/${JSON.parse(fs.readFileSync(f('slugs.json'), 'utf8')).moon}/`, get = async u => (await fetch(H + u)).status, two = conf(), langs = l => fs.writeFileSync(f('photoplay.config.json'), JSON.stringify({ ...conf(), languages: l })); await get(`${page}de/`); await get(`${page}cover-de.jpg`);
  langs(['en']); r = await online(); is('says what changed since the last upload', /[1-9]\d* removed/.test(r.out), r.out); r = await online('yes'); is('what was removed cannot be opened any more', r.code === 0 && await get(`${page}de/`) === 404 && await get(`${page}cover-de.jpg`) === 404 && await get(page) === 200, r.out); is('no rules stay in the folder', !fs.existsSync(f('site/_redirects')));
  r = await online('yes'); is('also after the next upload', r.code === 0 && await get(`${page}cover-de.jpg`) === 404, r.out);
  /* a removed page that only opens at its long address */
  { const m = fs.readFileSync(f('uploaded-manifest.json'), 'utf8'), o = JSON.parse(m); o.files['album/index.html'] = 'x'; fs.writeFileSync(f('uploaded-manifest.json'), JSON.stringify(o)); before.set('/album/index.html', 'x'); r = await node(['scripts/live.mjs']); is('npm run live finds a removed page at both of its addresses', r.code === 1 && /should be deleted on the server: 1/.test(r.out), r.out); before.delete('/album/index.html'); r = await node(['scripts/live.mjs']); is('and is content when it is gone', r.code === 0, r.out); fs.writeFileSync(f('uploaded-manifest.json'), m); }
  /* an upload breaks off after the files are there, then a page is removed, and an old rule file is left over */
  langs(two.languages); put({ late: true }); r = await online('yes'); put({ late: false }); await get(`${page}cover-de.jpg`); langs(['en']); r = await online('yes'); is('a broken upload is not forgotten', r.code === 0 && await get(`${page}cover-de.jpg`) === 404, r.out);
  fs.writeFileSync(f('site/_redirects'), `/${page}* /not-found/gone 302\n`);
  langs(two.languages); r = await online('yes'); is('what comes back can be opened', r.code === 0 && await get(`${page}de/`) === 200 && await get(`${page}cover-de.jpg`) === 200, r.out);
  put({ stuck: true }); r = await online('yes'); is('says so when an earlier upload stays', r.code === 1 && /may still be reachable/.test(r.out) && /up7/.test(r.out), r.out); put({ stuck: false });
  put({ fail: true }); r = await online('yes'); is('a broken upload is said', r.code === 1 && /upload failed/.test(r.out), r.out); put({ fail: false });
  r = await online('yes', 'other'); is('no second website by mistake', r.code === 1 && /already online/.test(r.out), r.out);
  r = await online('off'); is('off asks first', r.code === 0 && /Nothing was deleted/.test(r.out) && st().project === 'demo', r.out);
  r = await online('off', 'yes'); is('off takes it offline', r.code === 0 && !st().project && !fs.existsSync(f('online.json')) && /4321/.test(conf().baseUrl), r.out);
  const c = conf(); fs.writeFileSync(f('photoplay.config.json'), JSON.stringify({ ...c, baseUrl: 'https://films.example.org/' })); r = await online('yes', 'demo'); is('a website somewhere else is not moved', r.code === 1 && /already have an address/.test(r.out), r.out);
} finally { srv.close(); for (const [n, b] of Object.entries(keep)) b ? fs.writeFileSync(f(n), b) : fs.rmSync(f(n), { force: true }); await node(['scripts/build.mjs']); fs.rmSync(D, { recursive: true, force: true }); }
console.log(bad ? `${bad} faults` : 'All clear'); process.exit(bad ? 1 : 0);

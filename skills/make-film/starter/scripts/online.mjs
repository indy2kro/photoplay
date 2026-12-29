/* Puts the finished website online with a free account at Cloudflare Pages, and takes it offline again. Only `yes` uploads, only `off yes` deletes.
     npm run online                     what would be public, and where. Changes nothing
     npm run online -- login            sign in once, in the browser. The password goes to Cloudflare only
     npm run online -- yes <name>       the first time: the address becomes https://<name>.pages.dev/
     npm run online -- yes              later: brings what is online up to date
     npm run online -- off [yes]        what would be deleted there; with yes: takes everything offline
   online.json remembers the project. The tool of Cloudflare (wrangler, open source) goes into build/cloudflare at the first use, about 190 MB. */
import './plain.mjs'; import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { conf } from '../src/engine/lang.mjs';
const [what = 'show', ...more] = process.argv.slice(2), NOTE = 'online.json', CONF = 'photoplay.config.json', json = f => fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null, stop = m => { console.error(`\n${m}`); process.exit(1); }, OUT = path.resolve(conf.outputDir || 'site');
if (!['show', 'login', 'yes', 'off'].includes(what)) stop(`"${what}" is not known. Possible: npm run online, npm run online -- login, npm run online -- yes <name>, npm run online -- off`);
let mine = json(NOTE); const local = /^http:\/\/(localhost|127\.0\.0\.1)[:/]/.test(conf.baseUrl);

/* the tool of Cloudflare. One exact version: the texts and answers below are those of this version. It runs in a folder of its own, so that it finds no other settings. No usage statistics */
const VERSION = '4.177.0', DIR = path.resolve('build/cloudflare'), BIN = process.env.PHOTOPLAY_WRANGLER /* tests put a stand-in here */ || path.join(DIR, 'node_modules/wrangler/bin/wrangler.js');
const there = () => process.env.PHOTOPLAY_WRANGLER || json(path.join(DIR, 'node_modules/wrangler/package.json'))?.version === VERSION;
const install = () => { if (there()) return; console.log('Getting the tool of Cloudflare (only this time, about 190 MB) ...'); fs.mkdirSync(DIR, { recursive: true }); fs.writeFileSync(path.join(DIR, 'package.json'), '{ "private": true }\n');
  const a = ['install', '--no-audit', '--no-fund', '--loglevel=error', `wrangler@${VERSION}`], r = process.platform === 'win32' ? spawnSync(`npm ${a.join(' ')}`, { cwd: DIR, shell: true, stdio: 'inherit' }) : spawnSync('npm', a, { cwd: DIR, stdio: 'inherit' }); if (r.status !== 0) stop('The tool of Cloudflare could not be installed. Is there an internet connection?'); };
const run = (a, { show, env } = {}) => { fs.mkdirSync(DIR, { recursive: true }); const r = spawnSync(process.execPath, [BIN, ...a], { cwd: DIR, encoding: 'utf8', maxBuffer: 1e8, stdio: show ? 'inherit' : ['ignore', 'pipe', 'pipe'], env: { ...process.env, WRANGLER_SEND_METRICS: 'false', NO_COLOR: '1', FORCE_COLOR: '0', ...(mine?.account && { CLOUDFLARE_ACCOUNT_ID: mine.account }), ...env } }); return { ok: r.status === 0, out: r.stdout || '', all: `${r.stdout || ''}${r.stderr || ''}`.trim() }; };
const data = r => { try { return JSON.parse(r.out.slice(r.out.search(/[[{]/))); } catch { return null; } }, who = () => data(run(['whoami', '--json']));
const signedIn = () => { const w = who(); if (!w?.loggedIn) stop('Not signed in at Cloudflare yet. Run: npm run online -- login\nNo account? The page that opens has "Sign up". It is free and needs no bank card.'); return w; };

/* only files of the last build may go online: a photo that somebody put into the folder must not slip through */
const walk = (d, r = '') => fs.readdirSync(path.join(d, r), { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(d, `${r}${e.name}/`) : [r + e.name]);
const files = () => { const now = json('site-manifest.json')?.files; if (!now || !fs.existsSync(OUT)) stop('There is no website yet. Run npm run build first.'); const has = walk(OUT), extra = has.filter(f => !(f in now) && path.basename(f) !== '.DS_Store'), gone = Object.keys(now).filter(f => !fs.existsSync(path.join(OUT, f)));
  if (extra.length) stop(`${OUT} has files that the build did not make. Everything in this folder would be public, so move them away first:\n- ${extra.slice(0, 20).join('\n- ')}${extra.length > 20 ? `\n- and ${extra.length - 20} more` : ''}`); if (gone.length) stop(`${gone.length} files are missing in ${OUT}, for example ${gone[0]}. Run npm run build again.`);
  const size = f => fs.statSync(path.join(OUT, f)).size, big = Object.keys(now).filter(f => size(f) > 25 * 1024 ** 2), n = Object.keys(now).length; if (n > 20000) stop(`${n} files. Cloudflare takes 20,000 for free.`); if (big.length) stop(`Cloudflare takes files up to 25 MB. Too big: ${big.join(', ')}`); return { now, n, mb: Object.keys(now).reduce((a, f) => a + size(f), 0) / 1e6 }; };
const films = async () => Promise.all(fs.readdirSync('src/films').filter(f => f.endsWith('.mjs')).map(async f => (await import(`../src/films/${f}`)).default.pageTitle));
const set = (k, v) => { const s = fs.readFileSync(CONF, 'utf8'), at = new RegExp(`("${k}"\\s*:\\s*)"[^"]*"`); fs.writeFileSync(CONF, at.test(s) ? s.replace(at, (_, a) => a + JSON.stringify(v)) : s.replace('{', () => `{\n  "${k}": ${JSON.stringify(v)},`)); conf[k] = v; };
const build = () => { if (spawnSync(process.execPath, ['scripts/build.mjs'], { stdio: ['ignore', 'ignore', 'inherit'] }).status !== 0) stop('The website could not be built, so nothing was uploaded.'); };

if (what === 'login') { install(); const w = who(); if (w?.loggedIn) { console.log(`Already signed in${w.email ? ` as ${w.email}` : ''}.`); process.exit(0); }
  console.log('A page of Cloudflare opens in your browser. Sign in or sign up there, then press "Authorize" or "Allow". Photoplay may then see your account and change your Pages websites, nothing else.\n'); run(['login', '--scopes', 'account:read', 'user:read', 'pages:write'], { show: 1 }); if (!who()?.loggedIn) stop('That did not work: still not signed in. Try again: npm run online -- login'); console.log('\nSigned in. Next: npm run online'); process.exit(0); }

if (what === 'show') { const { now, n, mb } = files(), up = json('uploaded-manifest.json')?.files, t = await films();
  console.log(`${mine ? `Online: ${conf.baseUrl}` : local ? 'Not online yet.' : `The settings have the address ${conf.baseUrl}, but this command did not put the films there.`}`);
  console.log(`\nWith "yes" these would be public, ${n} files, ${mb.toFixed(0)} MB:\n- ${t.join('\n- ')}`);
  console.log(conf.landing === 'root' ? '\nThe front page shows all of them: who has the address sees every film.' : '\nThe front page is hidden: who gets the link of one film sees that film only.');
  console.log('Everybody who has a link can open it and pass it on, without a password. To limit who can open the films: docs/settings.md, "Only for some people".');
  if (mine && up) { const add = Object.keys(now).filter(f => up[f] !== now[f]).length, off = Object.keys(up).filter(f => !(f in now)).length; console.log(add || off ? `Since the last upload: ${add} files new or changed, ${off} removed.` : 'Nothing has changed since the last upload.'); }
  console.log(`\nNothing was uploaded. To do it: npm run online -- yes${mine ? '' : ' <name>'}`); process.exit(0); }

if (what === 'off') { if (!mine) stop(`This command did not put anything online: there is no ${NOTE}.`);
  if (more[0] !== 'yes') { console.log(`This deletes the website ${mine.address} at Cloudflare, with all films. Links that were sent stop working. The films on this computer stay.\nNothing was deleted. To do it: npm run online -- off yes`); process.exit(0); }
  install(); signedIn(); const r = run(['pages', 'project', 'delete', mine.project, '--yes']); if (!r.ok) stop(`Cloudflare did not delete it. The films are still online.\n${r.all}\nBy hand: https://dash.cloudflare.com, Workers & Pages, ${mine.project}, Settings, Delete project`);
  fs.rmSync(NOTE); fs.rmSync('uploaded-manifest.json', { force: true }); if (conf.baseUrl === mine.address) set('baseUrl', 'http://localhost:4321/'); console.log(`${mine.address} is offline. Copies that somebody saved, and preview pictures in chats, can still exist.`); process.exit(0); }

/* yes */
const name = more[0]; if (mine && name && name !== mine.project) stop(`The films are already online as "${mine.project}". Another name would be a second website. First: npm run online -- off yes`);
if (!mine) { if (!name) stop('Choose a name for the address: npm run online -- yes <name>\nIt becomes https://<name>.pages.dev/. Everybody who gets a link sees it, so better no family name.'); if (!/^[a-z0-9](?:[a-z0-9-]{0,56}[a-z0-9])?$/.test(name)) stop(`"${name}" cannot be an address. Use small letters a to z, digits and dashes, 58 at most.`);
  if (!local) stop(`The settings already have an address: ${conf.baseUrl}. If the films shall move to Cloudflare, set "baseUrl" in ${CONF} to "http://localhost:4321/" first. What is at the old address stays there until you delete it.`); }
build(); files(); install(); const w = signedIn();
if (!mine) { const acc = w.accounts || [], account = process.env.CLOUDFLARE_ACCOUNT_ID || acc[0]?.id; if (acc.length > 1 && !process.env.CLOUDFLARE_ACCOUNT_ID) stop(`You have ${acc.length} accounts at Cloudflare. Say which one, with CLOUDFLARE_ACCOUNT_ID:\n${acc.map(a => `- ${a.id}  ${a.name}`).join('\n')}`);
  /* --force: without it the tool puts new websites into another product (Workers) when an AI assistant runs it. There the address and the clean-up below are different */
  const r = run(['pages', 'project', 'create', name, '--production-branch', 'main', '--force'], { env: account ? { CLOUDFLARE_ACCOUNT_ID: account } : {} }), at = r.all.match(/available at (https?:\/\/[^\s/]+)/)?.[1]; if (!r.ok) stop(`Cloudflare did not make the website "${name}". If the name is taken, choose another one.\n${r.all}`); if (!at) stop(`Cloudflare did not say the address of "${name}". Look at https://dash.cloudflare.com, Workers & Pages.\n${r.all}`);
  mine = { host: 'cloudflare', project: name, account, address: `${at}/` }; fs.writeFileSync(NOTE, `${JSON.stringify(mine, null, 2)}\n`); set('baseUrl', mine.address); set('server', 'cloudflare'); build(); /* the previews in chats need the real address */ }
const { n, mb } = files(); console.log(`Uploading ${n} files, ${mb.toFixed(0)} MB, to ${mine.address} ...`);
/* the commit texts are set, or the tool would send the last one of the user's own git */
const log = path.join(DIR, 'upload.json'); fs.rmSync(log, { force: true }); const r = run(['pages', 'deploy', OUT, '--project-name', mine.project, '--branch', 'main', '--commit-hash', '0'.repeat(40), '--commit-message', 'films', '--commit-dirty=true'], { env: { WRANGLER_OUTPUT_FILE_PATH: log } });
if (!r.ok) stop(`The upload failed. What was online before is still there.\n${r.all}`);
const id = fs.existsSync(log) && fs.readFileSync(log, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)).find(l => l.type === 'pages-deploy')?.deployment_id;
/* every upload keeps an address of its own at Cloudflare. The earlier ones go, or a removed photo would stay reachable there */
const left = []; let cleaned = 0; for (let i = 0; id && i < 40; i++) { const l = run(['pages', 'deployment', 'list', '--project-name', mine.project, '--json']), all = l.ok && data(l); if (!all) { left.push('the list could not be read'); break; } if (!all.some(d => d.Id === id)) { if (i < 5) { await new Promise(ok => setTimeout(ok, 2000)); continue; } left.push('the new upload is not in the list'); break; } const old = all.filter(d => d.Id !== id); if (!old.length) break; const before = cleaned; for (const d of old) if (run(['pages', 'deployment', 'delete', d.Id, '--project-name', mine.project, '--force']).ok) cleaned++; if (cleaned === before) { left.push(...old.map(d => d.Deployment)); break; } }
if (!id) left.push('the number of the new upload is missing');
/* is everything there? The new version needs a moment until it is everywhere */
const door = await fetch(conf.baseUrl, { redirect: 'manual' }).then(r => /cloudflareaccess\.com/.test(r.headers.get('location') || ''), () => false); /* only for some people: this check cannot go in either */
let live = { status: 0 }; if (!door) for (const wait of [3, 10, 25, 45]) { await new Promise(ok => setTimeout(ok, process.env.PHOTOPLAY_WRANGLER ? 300 : wait * 1000)); live = spawnSync(process.execPath, ['scripts/live.mjs'], { encoding: 'utf8' }); if (live.status === 0) break; }
if (live.status !== 0) stop(`Uploaded, but not everything can be read at ${conf.baseUrl} yet:\n${live.stdout}${live.stderr}\nWait some minutes, then: npm run live`);
fs.copyFileSync('site-manifest.json', 'uploaded-manifest.json');
if (left.length) stop(`Online: ${conf.baseUrl}\nBUT earlier uploads may still be reachable, also photos you removed: ${left.join(', ')}\nTry again: npm run online -- yes. Or delete them by hand: https://dash.cloudflare.com, Workers & Pages, ${mine.project}, Deployments`);
console.log(`${door ? 'Online, only for the people you chose (so not checked from here)' : 'Online and complete'}: ${conf.baseUrl}${cleaned ? `\n${cleaned} earlier upload${cleaned > 1 ? 's' : ''} deleted.` : ''}\nThe address of every film is in DEPLOY.md. Open one on a phone, with sound.`);

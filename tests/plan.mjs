// Tests the plan of a film: the page, what it points out, and what stops it. Usage: node tests/plan.mjs <project with sorted example photos>
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process';
const P = path.resolve(process.argv[2]), f = n => path.join(P, n), file = f('trips/moon.plan.json'), keep = fs.readFileSync(file), settings = fs.readFileSync(f('photoplay.config.json')), ok = f('trips/moon.plan.approved.json'), good = JSON.parse(keep), page = () => fs.readFileSync(f('work/moon/plan/index.html'), 'utf8');
let bad = 0; const is = (t, c, more = '') => { console.log(`${c ? 'ok ' : 'NOT'} ${t}${c ? '' : `\n${more}`}`); if (!c) bad++; };
const run = (p, ...more) => { if (p) fs.writeFileSync(file, typeof p === 'string' ? p : JSON.stringify(p)); const r = spawnSync(process.execPath, ['scripts/py.mjs', 'plan', 'moon', ...more], { cwd: P, encoding: 'utf8' }); return { code: r.status, out: r.stdout + r.stderr }; };
const change = g => { const p = structuredClone(good); g(p.scenes, p); return run(p); }, at = (s, id) => s.find(x => x.id === id);
try {
  let r = run(), html = page(); const pics = [...html.matchAll(/<img src="([^"]+)"/g)].map(m => m[1]);
  is('the example plan: a page, nothing to look at', r.code === 0 && !/Still to look at/.test(r.out + html), r.out);
  is('every picture is there, and nothing comes from elsewhere', pics.length > 14 && pics.every(p => fs.existsSync(f(`work/moon/plan/${p}`))) && !/(src|href)="?(https?:)?\/\//.test(html), pics.join(' '));
  is('both languages, the proof, the spare photo, the special moment', ['Neighbours', 'Nachbarn', 'How we know', 'Instead?', 'The special moment'].every(t => html.includes(t)));
  is('no camera data in the copies', pics.every(p => !fs.readFileSync(f(`work/moon/plan/${p}`)).includes('Exif\0')));
  r = change((s, p) => { at(s, 'lawn').photo = 6; delete at(s, 'flag').proof; delete at(s, 'hello').say.de; delete at(s, 'print').special; delete at(s, 'three').sharp; delete at(s, 'leaving').word.en; at(s, 'cover').say = { en: ['Two hundred guests.'], de: ['Zweihundert Gäste.'] }; s.push({ ...at(s, 'breakfast'), id: 'again', photo: 1 }); p.ask = ['Is <b>this</b> true?']; }); html = page();
  is('points out: same photo twice, a blurred one, no proof, no proof with a drawing, a missing language, also the first one, no special moment, out of order', r.code === 0 && [/lawn: photo 6 is in flag already/, /three: photo 3 may be blurred/, /flag: no proof/, /cover: no proof/, /hello: nothing in de yet/, /leaving: nothing in en yet/, /no scene is marked "special"/, /again: 1969-07-16 comes after/].every(x => x.test(r.out)), r.out);
  is('a word that is missing in the first language still shows', html.includes('Schon?'));
  is('questions are on the page, as text', html.includes('Is &lt;b&gt;this&lt;/b&gt; true?'));
  const list = f('work/moon/index.json'), was = fs.readFileSync(list); fs.writeFileSync(list, JSON.stringify(JSON.parse(was).map(p => ({ ...p, file: `gone/${p.n}.jpg` })))); try { r = run(good); } finally { fs.writeFileSync(list, was); } is('originals on a disk that is not there: small copies instead', r.code === 0 && fs.existsSync(f('work/moon/plan/p4-760.jpg')), r.out);
  run(good); const whole = page(), shown = [...whole.matchAll(/<img src="([^"]+)"/g)].map(m => m[1]);
  r = change(s => { at(s, 'flag').photo = 99; at(s, 'hello').other = ['8']; delete at(s, 'cover').drawing; }); is('stops: photos that do not exist, a scene without a picture', r.code !== 0 && /flag: there is no photo 99/.test(r.out) && /hello: there is no photo 8/.test(r.out) && /cover: no "photo" and no "drawing"/.test(r.out), r.out);
  is('a plan that is refused leaves the last page whole', page() === whole && shown.every(p => fs.existsSync(f(`work/moon/plan/${p}`))) && !fs.existsSync(f('work/moon/plan.new')));
  r = run(good, 'approved'); is('approved: keeps a copy', r.code === 0 && fs.readFileSync(ok, 'utf8') === JSON.stringify(good), r.out);
  r = run(good); is('nothing changed since: says nothing', !/Different from/.test(r.out + page()), r.out);
  r = change(s => { at(s, 'flag').photo = 9; at(s, 'hello').say.en = ['Hi.']; s.splice(s.findIndex(x => x.id === 'quiet'), 1); s.push({ id: 'more', drawing: 'A star' }); }); is('lists what is different from the approved plan', r.code === 0 && [/flag: photo was 6/, /hello: say was .*I said hello/, /quiet: scene is gone/, /more: new scene/].every(x => x.test(r.out)) && page().includes('Different from the approved plan') && fs.readFileSync(ok, 'utf8') === JSON.stringify(good), r.out);
  fs.rmSync(ok);
  r = run('{ "scenes": [ }'); is('stops: not valid JSON', r.code !== 0 && /not valid JSON: line 1/.test(r.out) && !/Traceback/.test(r.out), r.out);
  fs.writeFileSync(f('photoplay.config.json'), JSON.stringify({ ...JSON.parse(settings), languages: ['en'] }));
  r = change(s => { for (const x of s) for (const k of ['word', 'say']) if (x[k]) x[k] = x[k].en; }); is('one language: plain texts are enough', r.code === 0 && !/Still to look at/.test(r.out) && page().includes('Neighbours'), r.out);
  fs.rmSync(file); r = run(); is('stops: no plan yet, says where to read', r.code !== 0 && /docs\/film-reference\.md/.test(r.out) && !/Traceback/.test(r.out), r.out);
} finally { fs.rmSync(ok, { force: true }); fs.writeFileSync(file, keep); fs.writeFileSync(f('photoplay.config.json'), settings); run(); }
console.log(bad ? `\n${bad} NOT as it should be` : '\nAll as it should be'); process.exit(bad ? 1 : 0);

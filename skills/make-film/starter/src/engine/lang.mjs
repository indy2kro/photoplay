/* The languages of the site. `languages` in photoplay.config.json lists them. Film files are written in the first one (or in `writtenIn`); src/words/<language>/<id>.mjs holds the others, as { 'Text of the film file': 'Translation' }.
   The first language has the plain addresses, the others live one folder deeper (de/). A text without a translation stops the build. See docs/film-reference.md. Used while building, not in the browser. */
import fs from 'node:fs'; import { timed, SLOW } from './timing.mjs'; import { UI as WORDS } from './ui.mjs';
export const conf = JSON.parse(fs.readFileSync('photoplay.config.json', 'utf8')), LANGS = conf.languages?.length ? conf.languages : ['en'], DEFAULT = LANGS[0], WRITTEN = conf.writtenIn || DEFAULT, folder = l => l === DEFAULT ? '' : `${l}/`;
for (const l of LANGS) if (!/^[a-z]{2,3}(-[a-z0-9]{2,8})?$/.test(l)) throw new Error(`"${l}" in languages is not a language code such as "de" or "pt-br" (lower case)`);
if (!LANGS.includes(WRITTEN)) throw new Error(`writtenIn is "${WRITTEN}", but languages has only ${LANGS.join(', ')}`);
/* pt-br uses the words of pt, unless it has its own */
for (const l of LANGS) WORDS[l] ||= WORDS[l.split('-')[0]];
for (const l of LANGS) if (!WORDS[l]) throw new Error(`No words for the language "${l}" yet: add it to src/engine/ui.mjs`);
export const UI = Object.fromEntries(LANGS.map(l => [l, { ...WORDS[l], ...conf.site?.[l] }]));
/* every word that the player or an own effect asks for (ui.done) must exist, else a button is silently empty */
for (const f of ['film', 'extras', 'places', 'own']) if (fs.existsSync(`src/engine/${f}.js`)) for (const [, k] of fs.readFileSync(`src/engine/${f}.js`, 'utf8').matchAll(/\bui\.(\w+)/g)) for (const l of LANGS) if (!(k in UI[l])) throw new Error(`src/engine/${f}.js uses the word "${k}", which "${l}" does not have: add it under site.${l} in photoplay.config.json`);
/* "search": true = search engines may show the films. og:locale wants a country as well: de_DE */
export const SEARCH = conf.search === true, locale = l => l === 'pt' ? 'pt_PT' : (m => `${m.language}_${m.region}`)(new Intl.Locale(l).maximize());
/* the folder of the site on its server, / or for example /films/. The local preview and the tests use the same one */
export const MOUNT = new URL(process.env.SITE_URL || conf.baseUrl).pathname;
/* a film in one language: 'rome' = the first language, 'rome/de' = German */
export const key = (id, l) => id + (l === DEFAULT ? '' : `/${l}`), unkey = k => { const [id, l] = k.split('/'); return [id, l || DEFAULT]; };
/* pictures with lettering can have a version per language, <name>-<language> (scripts/media.mjs): f = the file to use */
export const pictures = (media, lang) => Object.fromEntries(Object.entries(media).filter(([n]) => !n.includes('-')).map(([n, m]) => [n, media[`${n}-${lang}`] ? { ...media[`${n}-${lang}`], f: `${n}-${lang}` } : m]));
/* the translations of a film */
export const wordsOf = async (id, l, root = '.') => { const f = `${root}/src/words/${l}/${id}.mjs`; return l !== WRITTEN && fs.existsSync(f) ? (await import(/* @vite-ignore */ new URL(`file:///${fs.realpathSync(f).replaceAll('\\', '/').replace(/^\//, '')}`).href)).default : null; };
/* goes through every text of a film and puts f(text, where) in its place */
const letters = s => typeof s === 'string' && /\p{L}/u.test(s);
export function swap(trip, f) {
  const one = (s, w) => letters(s) ? f(s, w) : s, all = (l, w) => l.map(s => one(s, w)), html = (h, w) => h.split(/(<[^>]*>)/).map((s, i) => i % 2 ? s : s.replace(/\S(?:[\s\S]*\S)?/, m => one(m, w))).join(''), at = (l, i, w) => l.map(q => q.map((v, k) => k === i ? one(v, w) : v));
  const note = (n, w) => ({ ...n, html: /</.test(n.html) ? html(n.html, w) : one(n.html, w) });
  const scene = s => { const o = { ...s }, w = s.id, T = k => { if (typeof o[k] === 'string') o[k] = one(o[k], `${w} ${k}`); }; ['alt', 'altEnd', 'tap', 'more', 'again', 'oh', 'credits', 'small', 'word', 'count'].forEach(T);
    if (typeof s.word === 'object') { o.word = { ...s.word, t: one(s.word.t, `${w} word`) }; if (s.word.tm) o.word.tm = one(s.word.tm, `${w} word on phones`); } if (s.say) o.say = all(s.say, `${w} say`); if (s.subs) o.subs = at(s.subs, 2, `${w} say`);
    if (s.tag) o.tag = s.tag.map((v, i) => i < 2 ? one(v, `${w} tag`) : v); if (Array.isArray(s.count)) o.count = at(s.count, 2, `${w} count`); if (s.cards) o.cards = all(s.cards, `${w} card`); if (s.tags) o.tags = all(s.tags, `${w} tag`); if (s.note) o.note = note(s.note, `${w} note`); if (s.notes) o.notes = s.notes.map(n => note(n, `${w} note`));
    if (s.items) o.items = s.items.map(q => { const r = { ...q }; for (const k of ['alt', 'name', 'label', 'step']) if (k in q) r[k] = one(q[k], `${w} ${k}`); return r; }); return o; };
  const P = trip.places, o = { ...trip, title: all(trip.title, 'title'), card: { ...trip.card } }; for (const k of ['pageTitle', 'description', 'kicker', 'length']) o[k] = one(trip[k], k); for (const k of ['place', 'when', 'by']) o.card[k] = one(trip.card[k], `card ${k}`);
  if (P) o.places = { ...P, title: one(P.title, 'map title'), hello: one(P.hello, 'map hello'), hint: one(P.hint, 'map hint'), stars: P.stars.map(s => ({ ...s, name: one(s.name, 'star') })), names: at(P.names || [], 0, 'map name') };
  o.raw = (trip.scenes.raw || trip.scenes).map(scene); return o;
}
/* laid over a scene: objects are joined, everything else is replaced */
const lay = (a, b) => { const o = { ...a }; for (const k in b) o[k] = b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k] && typeof a[k] === 'object' && !Array.isArray(a[k]) ? lay(a[k], b[k]) : b[k]; return o; };
/* scenes with fixed times: a line that needs longer pushes the next ones back, and the scene gets longer */
const refit = s => { if (!s.subs) return s; let t = 0; const r = v => Math.round(v * 100) / 100, subs = s.subs.map(([a, b, x, ...z]) => { const from = Math.max(a, t), need = SLOW * Math.max(2.85, 1.45 + .36 * x.replace(/<[^>]+>/g, '').split(' ').length), to = Math.max(from + need, Math.min(b, from + need + 1.5)); t = to + .25; return [r(from), r(to), x, ...z]; }); return { ...s, subs, dur: r(Math.max(s.dur, t + .05)) }; };
/* w = the file of translations: { texts, same: [texts that stay as they are], scenes: { id: changes to that scene }, fix: scene => scene, for what a word list cannot say } */
export function localize(trip, lang, w) {
  if (lang === WRITTEN) return trip; if (!w) throw new Error(`${trip.id}: src/words/${lang}/${trip.id}.mjs is missing`);
  const lost = new Set(), same = new Set(w.same), o = swap(trip, (s, at) => { if (s in w.texts) return w.texts[s]; if (!same.has(s)) lost.add(`${at}: ${s}`); return s; }); if (lost.size) throw new Error(`${trip.id}: no ${lang} text for\n- ${[...lost].join('\n- ')}`);
  const { raw, ...rest } = o, S = raw.map(s => w.scenes?.[s.id] ? lay(s, w.scenes[s.id]) : s).map(w.fix || (s => s)); return { ...rest, scenes: trip.scenes.raw ? timed(S) : S.map(refit) };
}

/* Times the subtitles of a film so that every line can be read. A scene writes say: [...]: texts, and numbers that mean "not before this second".
   dur is then the shortest length. tag: [first, later] with tagOn: [line, seconds] changes the count in the corner. on: [line, seconds] on a word or a narrator = that long after the line starts (a narrator takes `take` seconds to arrive, .35 if left out). */
import fs from 'node:fs';
/* readingTime in photoplay.config.json: 1.3 = every line stays up 30% longer. Never shorter than the normal time */
export const SLOW = Math.max(1, +JSON.parse(fs.readFileSync('photoplay.config.json', 'utf8')).readingTime || 1);
const r = v => Math.round(v * 100) / 100, words = s => s.replace(/<[^>]+>/g, '').split(' ').length;
export const timed = scenes => Object.defineProperty(scenes.map(({ say, tagOn, ...s }) => {
  if (!say) return s; let t = .4; const subs = [];
  for (const q of say) if (typeof q === 'number') t = Math.max(t, q); else { const e = t + SLOW * Math.max(2.85, 1.45 + .36 * words(q)); subs.push([r(t), r(e), q]); t = e + .35; }
  const at = o => r(subs[o[0] - 1][0] + o[1]), fix = o => { const { on, take, ...k } = o; return on ? { ...k, at: 'n' in k ? [at(on), r(at(on) + (take || .35))] : at(on) } : o; };
  return { ...s, subs, dur: r(Math.max(s.dur || 0, t)), ...(s.word && { word: fix(s.word) }), ...(s.cast && { cast: s.cast.map(fix) }), ...(s.notes && { notes: s.notes.map(fix) }), ...(s.note && { note: fix(s.note) }), ...(tagOn && { tag: [...s.tag, at(tagOn)] }) };
}), "raw", { value: scenes }); // raw = as written, so that another language can be timed again

// Tests that a film follows its star map: scenes in the order of the stars, stars in the order of the photos. Takes no browser. Used by check.mjs. Alone: node scripts/order.mjs [film id]
import fs from 'node:fs'; import { pathToFileURL } from 'node:url';
export function order(t) { const bad = []; if (!t.places) return bad; const at = {}, S = t.places.stars; S.forEach((s, i) => s.see.forEach(id => { if (id in at) bad.push(`the scene "${id}" belongs to two stars`); at[id] = i; }));
  /* the film never goes back to an earlier star */
  let top = -1, by = ''; for (const { id } of t.scenes) if (id in at) { if (at[id] < top) bad.push(`the scene "${id}" goes back to "${S[at[id]].name}" after "${by}" (${S[top].name})`); else { top = at[id]; by = id; } }
  /* the stars follow the days of the photos. Cameras may differ by some hours, so half a day is allowed. places.clocks: 1 = the cameras disagree by days, no test */
  const f = `work/${t.id}/index.json`; if (t.places.clocks || !fs.existsSync(f)) return bad; const T = Object.fromEntries(JSON.parse(fs.readFileSync(f, 'utf8')).map(p => [p.n, Date.parse(p.time)]));
  let last = -Infinity, name = ''; for (const s of S) { const q = s.see.map(id => t.scenes.find(c => c.id === id)).map(c => T[(c?.bg ?? c?.items?.[0]?.img)?.match(/^[pbcgh](\d+)$/)?.[1]]).filter(Boolean); if (!q.length) continue; const a = Math.min(...q); if (a < last - 432e5) bad.push(`the star "${s.name}" comes after "${name}", but its photos are ${Math.round((last - a) / 36e5)} hours older`); if (a > last) { last = a; name = s.name; } }
  return bad; }
if (import.meta.main) { let n = 0; for (const f of fs.readdirSync('src/films').filter(f => f.endsWith('.mjs') && (!process.argv[2] || f === process.argv[2] + '.mjs'))) { const t = (await import(pathToFileURL(`src/films/${f}`))).default; for (const e of order(t)) { n++; console.log(`- ${t.id}: ${e}`); } } console.log(n ? `${n} problems` : 'Every film follows its map'); process.exit(n ? 1 : 0); }

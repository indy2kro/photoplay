// Makes the two example films from the photos in photos/apollo-11: every step that Claude does for your own trip, one after the other. Usage: npm run example
// Read src/films/moon.mjs (a comic film with a narrator) and src/films/apollo.mjs (a travel diary with a star map) next to the result.
import fs from 'node:fs'; import { spawn } from 'node:child_process';
const run = (...a) => new Promise((ok, no) => { const p = spawn(process.execPath, a, { stdio: ['ignore', 'pipe', 'pipe'] }); let s = ''; p.stdout.on('data', d => s += d); p.stderr.on('data', d => s += d); p.on('error', no); p.on('exit', c => c ? no(new Error(`node ${a.join(' ')}\n${s}`)) : ok(s)); }), py = (...a) => run('scripts/py.mjs', ...a), F = ['moon', 'apollo'];
const step = async (what, f) => { const t = Date.now(); process.stdout.write(`${what} ... `); await f(); console.log(`${((Date.now() - t) / 1000).toFixed(0)} s`); };
try {
  await step('Sorting the photos', async () => { for (const id of F) await py('gather', id); });
  await step('The plan, as a page: work/moon/plan/index.html', () => py('plan', 'moon'));
  await step('Grading them, cutting out the astronauts', async () => { fs.writeFileSync('work/moon/crops.json', '{ "3": [0, 0.04, 1, 0.94], "8": [0.02, 0, 0.97, 0.9] }'); await py('film_photos', 'moon', '1,2,3,4,5,6,7,8,9,10,11,12,13,14,15'); await py('film_layers', 'moon', '5', '6', '8'); await py('film_props', 'moon', '2', '4', '11'); fs.cpSync('work/moon/masters', 'work/apollo/masters', { recursive: true }); });
  await step('Drawings and music', () => Promise.all([(async () => { await run('src/art/moon.mjs'); await run('src/art/apollo.mjs'); await run('src/art/apollo.mjs', '--lang', 'de'); })(), py('music', 'moon'), py('music', 'apollo')]));
  await step('Link previews and tab icons', async () => { for (const id of F) await run('scripts/cover.mjs', id); });
  await step('The website', () => run('scripts/build.mjs'));
  console.log('\nDone. To watch: npm run preview, then open http://localhost:4321/\nTo get a video file: npm run movie -- moon (or: npm run movie -- moon phone)');
} catch (e) { console.error(`\n${e.message}`); process.exit(1); }

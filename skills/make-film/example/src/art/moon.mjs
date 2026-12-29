// Drawings for "My First Guests": the Moon in three moods, a rocket, the poster, and the picture for the end. Usage: node src/art/moon.mjs [names]
import { draw, svg, rnd, png } from '../../scripts/draw.mjs';
const C = '#f4ecd6', D = '#cfc3a4', K = '#1b2140', craters = [[-120, -150, 34], [150, -120, 26], [-190, 40, 24], [170, 110, 40], [-90, 185, 30], [60, -215, 20], [215, -20, 16], [30, 205, 16]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${D}"/><path d="M${x - r * .8} ${y - r * .3}a${r} ${r} 0 0 1 ${r * 1.5} ${-r * .3}" fill="none" stroke="#a99c7c" stroke-width="7" stroke-linecap="round"/>`).join('');
/* eyes: where the pupils look; brow: angle; mouth: a path */
const moon = ([ex, ey], brow, mouth, more = '') => `<circle r="262" fill="${C}" stroke="${K}" stroke-width="14"/><path d="M120-228A262 262 0 0 1 120 228 330 330 0 0 0 120-228z" fill="${D}" opacity=".55"/>${craters}
  ${[-78, 78].map((x, i) => `<circle cx="${x}" cy="-28" r="50" fill="#fff" stroke="${K}" stroke-width="11"/><circle cx="${x + ex}" cy="${-28 + ey}" r="21" fill="${K}"/><circle cx="${x + ex + 7}" cy="${-36 + ey}" r="7" fill="#fff"/><path d="M${x - 46}-98h92" stroke="${K}" stroke-width="15" stroke-linecap="round" transform="rotate(${i ? brow : -brow} ${x} -98)"/>`).join('')}
  <path d="M-28-28h56" stroke="${K}" stroke-width="10"/><path d="${mouth}" fill="none" stroke="${K}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>${more}`;
const face = (...a) => svg(600, 600, `<g transform="translate(300 300)">${moon(...a)}</g>`);
const rocket = k => `<g transform="${k}"><path d="M-46 150-112 236-46 214zM46 150 112 236 46 214z" fill="#e2553d" stroke="${K}" stroke-width="12" stroke-linejoin="round"/><path d="M0-230C70-150 74-20 58 200H-58C-74-20-70-150 0-230z" fill="#fff8e6" stroke="${K}" stroke-width="13" stroke-linejoin="round"/><path d="M0-230c34 38 52 84 60 134H-60c8-50 26-96 60-134z" fill="#e2553d" stroke="${K}" stroke-width="12" stroke-linejoin="round"/><circle cy="-10" r="34" fill="#8fd3e8" stroke="${K}" stroke-width="12"/><path d="M-38 212C-30 270-12 290 0 336 12 290 30 270 38 212z" fill="#ffc94d" stroke="${K}" stroke-width="10" stroke-linejoin="round"/></g>`;
const stars = (w, h, n, s) => { const r = rnd(s); return Array.from({ length: n }, () => `<circle cx="${r() * w | 0}" cy="${r() * h | 0}" r="${1.5 + r() * 4.5}" fill="#fff" opacity="${.35 + r() * .6}"/>`).join(''); };
await draw('moon', '', {
  e1: () => face([0, 12], 6, 'M-52 96q52 34 104 0'),
  e2: () => face([-20, 14], -16, 'M-44 116q44-34 88-4'),
  e3: () => face([16, -14], 14, 'M-70 84q70 76 140 0'),
  e4: () => svg(300, 640, rocket('translate(150 262)')),
  d1: () => svg(2000, 1500, `<defs><linearGradient id="n" x2="0" y2="1"><stop stop-color="#141a3c"/><stop offset="1" stop-color="#34458a"/></linearGradient></defs><rect width="2000" height="1500" fill="url(#n)"/>${stars(2000, 1500, 190, 11)}
    <path d="M1980 1450C1500 1500 1180 1180 900 760" fill="none" stroke="#fff" stroke-width="7" stroke-dasharray="4 26" stroke-linecap="round" opacity=".8"/>
    <g transform="translate(450 560) scale(1.28)">${moon([24, 6], 14, 'M-60 92q60 60 120 0')}</g>${rocket('translate(985 905) rotate(-38) scale(.6)')}
    <g transform="translate(1905 1430)"><circle r="150" fill="#4aa3c8" stroke="${K}" stroke-width="12"/><path d="M-90-60q50-60 100-30t60 60-70 30-90-60zM-30 60q50-20 80 20l-50 40z" fill="#7dbb6a"/></g>`),
  e9: () => `<img src="${png('work/moon/masters/c8.png')}" style="width:1216px">`,
}, { e1: 600, e2: 600, e3: 600 });

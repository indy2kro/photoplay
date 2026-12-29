// Drawings for "Eight Days in July": a typed diary page as the poster, a small capsule for the star map and the icon, a stamp. Usage: node src/art/apollo.mjs [names]
import { draw, svg, rnd, face, grain, png, say } from '../../scripts/draw.mjs';
const K = '#1d2b3a', R = '#c23b2a', F = 'special-elite-latin-400-normal.woff2';
const capsule = `<path d="M-70 92C-40 122 40 122 70 92L30-74Q0-104-30-74z" fill="#f3f0e6" stroke="${K}" stroke-width="10" stroke-linejoin="round"/><path d="M-70 92C-40 122 40 122 70 92L64 66C36 90-36 90-64 66z" fill="#b98a4e" stroke="${K}" stroke-width="8" stroke-linejoin="round"/><path d="M-16-30h32l6 34h-44z" fill="#7fb4cc" stroke="${K}" stroke-width="7" stroke-linejoin="round"/>`;
await draw('apollo', face('T', F), {
  e1: () => svg(260, 260, `<g transform="translate(130 118)">${capsule}</g>`),
  e2: () => `<div style="width:560px;padding:34px 20px;border:12px solid ${R};border-radius:26px;color:${R};font:86px/1 T;text-align:center;transform:rotate(-7deg);margin:60px">${say({ en: 'Back on time', de: 'Pünktlich zurück' })}</div>`,
  d1: () => { const r = rnd(5), L = Array.from({ length: 5 }, (_, i) => `<rect x="120" y="${620 + i * 54}" width="${560 + r() * 230 | 0}" height="9" rx="4" fill="${K}" opacity=".22"/>`).join('');
    return svg(2000, 1500, `<defs>${grain('g', .16)}</defs><rect width="2000" height="1500" fill="#28465a"/><rect width="2000" height="1500" filter="url(#g)"/><g transform="rotate(-3 480 760)"><rect x="52" y="72" width="880" height="860" fill="#0006"/><rect x="40" y="50" width="880" height="860" fill="#f1e9d4"/><rect x="40" y="50" width="880" height="860" filter="url(#g)" opacity=".5"/>
      <circle cx="235" cy="470" r="92" fill="#5d9ab5" stroke="${K}" stroke-width="7"/><path d="M185 430q40-40 70-14t40 40-60 20-50-46zM220 510q34-10 50 16l-36 22z" fill="#8fae6c"/><circle cx="765" cy="235" r="58" fill="#d9d2bd" stroke="${K}" stroke-width="7"/><circle cx="748" cy="222" r="11" fill="#b5ad95"/><circle cx="784" cy="252" r="14" fill="#b5ad95"/>
      <path d="M322 425C470 300 560 190 700 190 850 190 862 300 770 318 640 340 520 420 330 500" fill="none" stroke="${R}" stroke-width="9" stroke-dasharray="26 18" stroke-linecap="round"/><g transform="translate(520 268) rotate(58) scale(.42)">${capsule}</g>${L}</g>`); },
  e9: () => `<img src="${png('work/apollo/masters/c5.png')}" style="width:1268px">`,
}, {}, ['e2']);

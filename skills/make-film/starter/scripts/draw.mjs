// Shared by the art scripts of the films: prints SVG or HTML drawings to work/<id>/masters with a local browser, and makes a sheet to look at.
import fs from 'node:fs'; import { chromium } from 'playwright'; import sharp from 'sharp';
export const font = f => `data:font/woff2;base64,${fs.readFileSync(`src/fonts/${f}`).toString('base64')}`, png = f => `data:image/png;base64,${fs.readFileSync(f).toString('base64')}`;
export const face = (n, f, u = '') => `@font-face{font-family:${n};src:url(${font(f)})${u && `;unicode-range:${u}`}}`, EXT = 'U+0100-02FF';
/* `node scripts/art/<film>.mjs --lang de [names]` draws the pictures with lettering again in German, into masters/de. say({ en: 'Home', de: 'Zuhause' }) picks the words */
const A = process.argv.slice(2), li = A.indexOf('--lang'); export const LANG = li < 0 ? '' : A[li + 1], say = t => t[LANG] ?? Object.values(t)[0], only = A.filter((a, i) => !a.startsWith('--') && (li < 0 || i !== li + 1))[0]?.split(',');
export const svg = (w, h, b) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="display:block">${b}</svg>`;
export const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
export const grain = (id, a = .34, dark = '.1 0 0 0 0 .05 0 0 0 0 .03') => `<filter id="${id}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 ${dark.replaceAll(' 0 0 0 0 ', ' 0 0 0 0 ')} 0 0 0 ${1.4 * a * 3} ${-.62 * a * 3}"/></filter>`;
/* jobs: name -> function that returns SVG or HTML. e pictures are trimmed; widths limits their size; words = the names of the pictures with lettering */
export async function draw(id, css, jobs, widths = {}, words = []) {
  if (LANG && !words.length) throw new Error(`${id} has no picture with lettering`);
  const M = `work/${id}/masters${LANG && `/${LANG}`}`, all = LANG ? words : Object.keys(jobs), b = await chromium.launch(); for (const d of [M, `work/${id}/sheets`]) fs.mkdirSync(d, { recursive: true });
  await Promise.all(all.filter(k => !only || only.includes(k)).map(async k => { const p = await b.newPage({ viewport: { width: 2400, height: 1800 } }); await p.setContent(`<style>*{margin:0;box-sizing:border-box}body{width:max-content}${css}</style>${await jobs[k]()}`); await p.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map(i => i.decode())])); await p.waitForTimeout(300);
    let o = sharp(await p.locator('body > :not(style)').first().screenshot({ omitBackground: true })); if (k[0] === 'e') o = sharp(await o.trim().toBuffer()); if (widths[k]) o = o.resize({ width: widths[k] }); if ('pd'.includes(k[0])) o = o.flatten(); await o.png().toFile(`${M}/${k}.png`); await p.close(); })); await b.close();
  const info = await Promise.all(all.map(async k => [k, await sharp(`${M}/${k}.png`).metadata()])); console.log(info.map(([k, m]) => `${k} ${m.width}x${m.height}`).join(', '));
  await sharp({ create: { width: 2000, height: Math.ceil(all.length / 4) * 500, channels: 3, background: '#7d9aa5' } }).composite(await Promise.all(all.map(async (k, i) => ({ input: await sharp(`${M}/${k}.png`).resize(490, 490, { fit: 'inside' }).toBuffer(), left: i % 4 * 500, top: Math.floor(i / 4) * 500 })))).jpeg({ quality: 88 }).toFile(`work/${id}/sheets/art${LANG && `-${LANG}`}.jpg`);
}

// Play, pause, scroll and music checks. Used by check.mjs. Alone: node scripts/film_play.mjs <url> <mouse|touch|reduced>
import { chromium } from 'playwright';
export const ARGS = ['--autoplay-policy=no-user-gesture-required'];
export async function playing(b, url, what) { const tc = what === 'touch';
const c = await b.newContext({ viewport: tc ? { width: 390, height: 844 } : { width: 1920, height: 940 }, hasTouch: tc, isMobile: tc, reducedMotion: what === 'reduced' ? 'reduce' : 'no-preference' }), p = await c.newPage(), errs = [], R = {}; p.on('pageerror', e => errs.push(e.message)); p.on('console', x => ['error', 'warning'].includes(x.type()) && errs.push(x.text()));
await p.goto(url); await p.waitForFunction(() => window.__film); await p.waitForTimeout(500); const w = ms => p.waitForTimeout(ms), S = async () => [await p.evaluate(() => +(scrollY / 150).toFixed(1)), await p.evaluate(() => document.querySelector('#play').classList.contains('paused')) ? 'paused' : 'playing', await p.evaluate(() => __film.music())].flat().join(' ');
const hit = () => tc ? p.touchscreen.tap(190, 300) : p.mouse.click(700, 300);
await (tc ? p.tap('#start', { force: true }) : p.click('#start', { force: true })); await w(3000); R.started = await S(); await hit(); await w(900); R.clickPause = await S(); await w(900); R.stillPaused = await S(); await hit(); await w(1500); R.clickPlay = await S();
if (!tc) { await p.mouse.wheel(0, 900); await w(400); R.scrolled = await S(); await w(1600); R.carriesOn = await S(); await p.keyboard.press('Tab'); await p.evaluate(() => document.activeElement.blur()); await p.keyboard.press('Space'); await w(700); R.space = await S(); await p.mouse.wheel(0, 900); await w(900); R.scrollWhilePaused = await S(); }
await p.click('#play'); await w(900); R.button = await S(); await p.click('#snd'); await w(900); R.muted = await S(); await p.click('#snd');
await p.evaluate(() => { __film.seek(__film.LEN - 1.5); }); await p.click('#play'); await w(8500); R.end = await S(); await p.click('#again'); await w(1500); R.again = await S(); R.len = await p.evaluate(() => __film.LEN);
await c.close(); return { ...R, errs }; }
if (import.meta.main) { const [, , url, what] = process.argv, b = await chromium.launch({ args: ARGS }); console.log(what, JSON.stringify(await playing(b, url, what), null, 1)); await b.close(); }

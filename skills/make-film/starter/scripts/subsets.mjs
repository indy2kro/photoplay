/* Alphabets: which font files the languages of the site need, and which letters each file is for. Latin is always there. Languages written from right to left, and Chinese, Japanese and Korean, do not work yet: the lettering is built letter by letter, from left to right. */
import { LANGS } from '../src/engine/lang.mjs';
export const RANGE = { latin: '', 'latin-ext': 'U+0100-02FF', cyrillic: 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116', 'cyrillic-ext': 'U+0460-048F,U+0492-04AF,U+04B2-052F', greek: 'U+0370-03FF', 'greek-ext': 'U+1F00-1FFF', vietnamese: 'U+0300-0309,U+0323,U+1EA0-1EF9,U+20AB' };
const MORE = { ru: ['cyrillic'], uk: ['cyrillic'], bg: ['cyrillic'], sr: ['cyrillic'], mk: ['cyrillic'], be: ['cyrillic'], kk: ['cyrillic', 'cyrillic-ext'], el: ['greek', 'greek-ext'], vi: ['vietnamese'] };
export const needed = ['latin', 'latin-ext', ...new Set(LANGS.flatMap(l => MORE[l.split('-')[0]] || []))];

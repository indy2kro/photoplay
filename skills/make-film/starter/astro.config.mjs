import { defineConfig } from 'astro/config';
import fs from 'node:fs';
const url = new URL(process.env.SITE_URL || JSON.parse(fs.readFileSync('photoplay.config.json', 'utf8')).baseUrl);
export default defineConfig({ output: 'static', site: url.origin, base: url.pathname, trailingSlash: 'always', publicDir: './build/public', outDir: './dist', devToolbar: { enabled: false }, vite: { build: { assetsInlineLimit: 0 } } });

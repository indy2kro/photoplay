// Runs a Python tool with the project's own Python (.venv, made by npm run setup). Usage: npm run py -- <tool> [arguments]   Tools: scripts/*.py, or a path such as src/music/rome.py
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process';
export const python = [path.resolve('.venv/Scripts/python.exe'), path.resolve('.venv/bin/python')].find(f => fs.existsSync(f));
if (import.meta.main) { const [tool, ...rest] = process.argv.slice(2), file = tool?.includes('/') ? tool : `scripts/${tool}.py`;
  if (!python) { console.error('Python is not set up yet. Run: npm run setup'); process.exit(2); } if (!tool || !fs.existsSync(file)) { console.error(`No such tool. There are: ${fs.readdirSync('scripts').filter(f => f.endsWith('.py') && !/common|synth|curate/.test(f)).map(f => f.slice(0, -3)).join(', ')}`); process.exit(2); }
  process.exit(spawnSync(python, [file, ...rest], { stdio: 'inherit', env: { U2NET_HOME: path.resolve('.venv/models') /* the cutout model stays in this folder too */, ...process.env, PYTHONUTF8: '1', PYTHONPATH: path.resolve('scripts') } }).status ?? 1); }

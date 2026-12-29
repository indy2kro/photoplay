/* ffmpeg: the one on this computer, or the one that came with the Python tools (imageio-ffmpeg) */
import { spawnSync } from 'node:child_process'; import { python } from './py.mjs';
export const ffmpeg = () => { if (spawnSync('ffmpeg', ['-version']).status === 0) return 'ffmpeg'; const r = python && spawnSync(python, ['-c', 'import imageio_ffmpeg; print(imageio_ffmpeg.get_ffmpeg_exe())'], { encoding: 'utf8' }); if (r?.status === 0) return r.stdout.trim(); throw new Error('ffmpeg not found. Run: npm run setup'); };

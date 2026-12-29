"""Music of a film, written to assets/<id>/music.mp3 without any tags. Usage:
npm run music -- <id>                             plays the notes in src/music/<id>.py
npm run music -- <id> song.mp3 [start] [seconds]  a part of your own file, faded at both ends. Only music you may use: a film with a known song must stay private"""
import runpy, subprocess, sys
from pathlib import Path
from common import ffmpeg, film_id
if len(sys.argv) < 2: sys.exit(__doc__)
id, own = film_id(sys.argv[1]), sys.argv[2:]; out = Path("assets") / id / "music.mp3"; out.parent.mkdir(parents=True, exist_ok=True)
if own:
    a, d = float(own[1]) if len(own) > 1 else 0, float(own[2]) if len(own) > 2 else 100
    subprocess.run([ffmpeg(), "-y", "-loglevel", "error", "-ss", str(a), "-t", str(d), "-i", own[0], "-vn", "-af", f"afade=t=in:d=.4,afade=t=out:st={d - 2}:d=2,loudnorm=I=-18:TP=-2", "-ar", "44100", "-b:a", "128k", "-map_metadata", "-1", str(out)], check=True)
    mb = out.stat().st_size / 1e6; print(f"{out}, {mb:.2f} MB. In the film file: music: {{ file: '{out.as_posix()}', start: .05, loop: {d - .1:g} }}"); sys.exit("Too heavy: take fewer seconds" if mb > 2 else 0)
f = Path("src/music") / f"{id}.py"
if not f.exists(): sys.exit(f"{f} is missing. Copy an example, or give a music file")
sys.argv = [str(f), str(out)]; runpy.run_path(str(f), run_name="__main__")

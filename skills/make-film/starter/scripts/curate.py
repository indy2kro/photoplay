"""Sorts the photos of one trip by the time they were taken, groups bursts, flags blur, makes numbered contact sheets, and writes down the days and places.

Called by gather.py (npm run photos -- <id>). Only reads the photos. Everything is written to work/<id>:
index.json (one entry per photo, n = its number), sheets/best_*.jpg, days.md (days, times, places from GPS, captions).
Dates come from the camera (EXIF), else from a Google Takeout file beside the photo, else from the file name, else from the file.
"""
import hashlib
import json
import os
import re
from collections import Counter
from concurrent.futures import ProcessPoolExecutor
from datetime import datetime, timezone
from functools import lru_cache
from pathlib import Path

import cv2
import imagehash
import numpy as np
import pillow_heif
from PIL import Image, ImageDraw, ImageFile, ImageOps

from common import PHOTO, label, work as folder

pillow_heif.register_heif_opener()
cv2.setNumThreads(1)  # one thread per worker: the workers already fill the processor
BURST_SECONDS = 45
BURST_DISTANCE = 16
DUPLICATE_DISTANCE = 4


@lru_cache(8)
def sidecars(folder):
    return sorted(f for f in folder.iterdir() if f.suffix == ".json")


def takeout(path):
    """The file that Google Takeout writes beside a photo: IMG_1.jpg.json or IMG_1.jpg.supplemental-metadata.json, with a long name cut short.
    The second photo of a name is IMG_1(1).jpg, and its file IMG_1.jpg(1).json or IMG_1.jpg.supplemental-metadata(1).json"""
    split = lambda s: m.groups() if (m := re.fullmatch(r"(.*)\((\d+)\)", s)) else (s, None)
    base, k = split(path.stem)
    tries = [(path.name, None)] + ([(base + path.suffix, k)] if k else [])
    for f in (f for name, k in tries for f in sidecars(path.parent) for s, n in [split(f.stem)]
              if n == k and (s == name or s.startswith(name + ".") or len(s) >= 40 and name.startswith(s))):
        try:
            d = json.loads(f.read_text(encoding="utf-8"))
            if isinstance(d, dict):
                return d
        except ValueError:
            pass
    return {}


def taken(exif, path, side):
    """-> time, how sure: camera, takeout, name or file"""
    raw = exif.get_ifd(0x8769).get(36867) or exif.get(306)
    try:
        return datetime.strptime(str(raw).strip("\x00 "), "%Y:%m:%d %H:%M:%S"), "camera"
    except ValueError:
        pass
    if stamp := side.get("photoTakenTime", {}).get("timestamp"):
        return datetime.fromtimestamp(int(stamp), timezone.utc).replace(tzinfo=None), "takeout"
    m = re.search(r"((?:19|20)\d\d)[-_.]?(\d\d)[-_.]?(\d\d)(?:[-_ T.]+(\d\d)[-_.:]?(\d\d)[-_.:]?(\d\d))?", path.stem)
    try:
        return datetime(*(int(v or 0) for v in m.groups())), "name"
    except (AttributeError, ValueError):
        return datetime.fromtimestamp(path.stat().st_mtime).replace(microsecond=0), "file"


def place(exif, side):
    g = exif.get_ifd(0x8825)
    try:
        lat, lon = (float(d) + float(m) / 60 + float(s) / 3600 for d, m, s in (g[2], g[4]))
        lat, lon = lat * (-1 if g.get(1) == "S" else 1), lon * (-1 if g.get(3) == "W" else 1)
    except (KeyError, TypeError, ValueError, ZeroDivisionError):
        lat, lon = (side.get("geoData", {}).get(k) or 0 for k in ("latitude", "longitude"))
    return [round(lat, 5), round(lon, 5)] if (lat or lon) and abs(lat) <= 90 and abs(lon) <= 180 else None


def analyse(args):
    path, thumb = args
    side = takeout(path)
    damaged = False
    for ImageFile.LOAD_TRUNCATED_IMAGES in (False, True):
        try:
            im = Image.open(path)
            exif = im.getexif()
            when, sure = taken(exif, path, side)
            gps, camera = place(exif, side), str(exif.get(272) or "").strip("\x00 ")
            note = side.get("description") or ""
            im.draft("RGB", (1600, 1600))
            im = ImageOps.exif_transpose(im).convert("RGB")
            break
        except Exception as e:  # half copied, not a picture at all, or far too large: one file must not stop the others
            if damaged:
                return dict(file=path.as_posix(), unreadable=str(e).splitlines()[0][:120] if str(e) else type(e).__name__)
            damaged = True
    im.thumbnail((1600, 1600))
    gray = cv2.cvtColor(np.asarray(im), cv2.COLOR_RGB2GRAY)
    # Sharpest tiles, so a soft background does not count as blur.
    lap = cv2.Laplacian(gray, cv2.CV_64F)
    h, w = gray.shape
    tiles = [lap[y * h // 6:(y + 1) * h // 6, x * w // 6:(x + 1) * w // 6].var()
             for y in range(6) for x in range(6)]
    sharp = float(np.mean(sorted(tiles)[-6:]))
    phash = str(imagehash.phash(im))
    im.thumbnail((640, 640))
    im.save(thumb, quality=82)
    return dict(file=path.as_posix(), thumb=thumb.as_posix(), time=when.isoformat(), sure=sure, gps=gps, camera=camera, note=note, sharp=round(sharp, 1), phash=phash, damaged=damaged)


def sheets(items, out, prefix, cols=6, rows=4, cell=300):
    font = label(20)
    for old in out.glob(f"{prefix}_*.jpg"):
        old.unlink()
    per = cols * rows
    for s in range(0, len(items), per):
        page = Image.new("RGB", (cols * cell, rows * (cell + 26)), "white")
        draw = ImageDraw.Draw(page)
        for i, it in enumerate(items[s:s + per]):
            x, y = i % cols * cell, i // cols * (cell + 26)
            im = Image.open(it["thumb"])
            im.thumbnail((cell - 6, cell - 4))
            page.paste(im, (x + 3, y + 2))
            extra = f" +{it['alts']}" if it.get("alts") else ""
            soft = " soft" if it.get("soft") else ""
            draw.text((x + 4, y + cell), f"#{it['n']}  {it['time'][8:10]}. {it['time'][11:16]}{extra}{soft}",
                      fill="black", font=font)
        page.save(out / f"{prefix}_{s // per + 1:02d}.jpg", quality=84)


def days(items, out):
    """What the photos know by themselves: for the story, the route and the star map. Stays on this computer."""
    L = ["# Days and places, from the photos", "Coordinates are rounded to about a kilometre. They may include a home or a hotel: never publish them as they are.", ""]
    for d in sorted({r["time"][:10] for r in items}):
        p = [r for r in items if r["time"][:10] == d]
        L.append(f"## {d}: {len(p)} photos, #{p[0]['n']} to #{p[-1]['n']}, {p[0]['time'][11:16]} to {p[-1]['time'][11:16]}")
        last = None
        for r in p:
            at = r["gps"] and tuple(round(v, 2) for v in r["gps"])
            if at and at != last:
                L.append(f"- {r['time'][11:16]} #{r['n']}: {at[0]}, {at[1]}"); last = at
        L += [f"- #{r['n']}: {r['note']}" for r in p if r["note"]] + [""]
    sure, cams = Counter(r["sure"] for r in items), Counter(r["camera"] or "unknown" for r in items)
    L += ["## How sure", "Dates from: " + ", ".join(f"{k} {v}" for k, v in sure.most_common()), "Cameras: " + ", ".join(f"{k} {v}" for k, v in cams.most_common(8)) + ". Two cameras can disagree by hours: compare photos of the same moment."]
    out.write_text("\n".join(L) + "\n", encoding="utf-8")


def curate(id, sources, start=None, end=None):
    work = folder(id)
    thumbs, out = work / "thumbs", work / "sheets"
    thumbs.mkdir(parents=True, exist_ok=True)
    out.mkdir(parents=True, exist_ok=True)
    files = sorted({p.resolve() for s in sources for p in ([s] if s.is_file() else s.rglob("*")) if p.suffix.lower() in PHOTO and not p.name.startswith(".")})
    if not files:
        raise SystemExit("No photos found")
    print(f"{len(files)} photos, reading them ...", flush=True)
    with ProcessPoolExecutor(max_workers=min(8, os.cpu_count() or 4)) as pool:
        items = list(pool.map(analyse, [(p, thumbs / f"{p.stem[:60]}_{hashlib.sha1(str(p).encode()).hexdigest()[:8]}.jpg") for p in files], chunksize=4))
    lost = [r for r in items if "unreadable" in r]
    items = [r for r in items if "unreadable" not in r]
    if not items:
        raise SystemExit(f"None of the {len(lost)} photos could be read. The first one: {lost[0]['file']}: {lost[0]['unreadable']}")
    if start or end:
        items = [r for r in items if (start or "") <= r["time"][:10] <= (end or "9999")]
        print(f"{len(items)} of them taken between {start or 'the start'} and {end or 'today'}")
        if not items:
            raise SystemExit("None in these days. Are the dates in trips/<id>.json right?")
    items.sort(key=lambda r: (r["time"], r["file"]))
    limit = float(np.percentile([r["sharp"] for r in items], 6))
    group, hashes = 0, []
    for n, r in enumerate(items, 1):
        h = imagehash.hex_to_hash(r["phash"])
        if n > 1:
            gap = datetime.fromisoformat(r["time"]) - datetime.fromisoformat(items[n - 2]["time"])
            burst = gap.total_seconds() <= BURST_SECONDS and h - hashes[-1] <= BURST_DISTANCE
            if not burst:
                group += 1
        r.update(n=n, group=group, soft=r["sharp"] < limit)
        r["dup_of"] = next((items[i]["n"] for i, o in enumerate(hashes) if h - o <= DUPLICATE_DISTANCE), None)
        hashes.append(h)
    best = []
    for g in range(group + 1):
        members = [r for r in items if r["group"] == g]
        top = max(members, key=lambda r: r["sharp"])
        top["alts"] = len(members) - 1
        best.append(top)
    keep = [r for r in best if not r["dup_of"] or r["alts"]]
    for r in items:
        r["best"] = r in keep
    (work / "index.json").write_text(json.dumps(items, indent=1), encoding="utf-8")
    sheets(keep, out, "best")
    days(items, work / "days.md")
    print(f"{len(items)} photos, {group + 1} groups, {len(keep)} kept, "
          f"{sum(r['soft'] for r in items)} soft, {sum(bool(r['dup_of']) for r in items)} near-duplicates")
    for r in items:
        if r["damaged"]:
            print(f"damaged file, opened anyway: #{r['n']} {r['file']}")
    if lost:
        print(f"{len(lost)} files could not be read and are left out:", *(f"{r['file']}: {r['unreadable']}" for r in lost[:20]), sep="\n  ")


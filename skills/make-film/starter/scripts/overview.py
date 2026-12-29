"""Compact overview of a big trip (600+ photos): the sharpest photo of every few minutes, 84 to a page.

Usage: npm run py -- overview <id> [photos, default 340] [only paths containing this]
After npm run photos. Writes work/<id>/sheets/over_*.jpg. For planning only: view the best_* sheets before choosing photos for a film.
"""
import sys
from datetime import datetime
from PIL import Image, ImageDraw
from common import index, label, work as folder

work, want = folder(sys.argv[1]), int(sys.argv[2]) if len(sys.argv) > 2 else 340
only = sys.argv[3] if len(sys.argv) > 3 else ""
rows = [r for r in index(work)
        if r["best"] and not r["soft"] and only in r["file"]]
minutes, pick = 1, rows
while len(pick) > want:
    slots = {}
    for r in rows:
        slot = int(datetime.fromisoformat(r["time"]).timestamp() // (60 * minutes))
        if slot not in slots or (r["alts"], r["sharp"]) > (slots[slot]["alts"], slots[slot]["sharp"]):
            slots[slot] = r
    pick, minutes = list(slots.values()), minutes + 1
cols, lines, cell = 12, 7, 165
font = label(14)
for old in (work / "sheets").glob("over_*.jpg"):
    old.unlink()
for s in range(0, len(pick), cols * lines):
    part = pick[s:s + cols * lines]
    page = Image.new("RGB", (cols * cell, -(-len(part) // cols) * (cell + 18)), "white")
    draw = ImageDraw.Draw(page)
    for i, r in enumerate(part):
        x, y = i % cols * cell, i // cols * (cell + 18)
        im = Image.open(r["thumb"]); im.thumbnail((cell - 4, cell - 2)); page.paste(im, (x + 2, y + 1))
        draw.text((x + 3, y + cell), f"#{r['n']} {r['time'][8:10]}. {r['time'][11:16]}", fill="black", font=font)
    page.save(work / "sheets" / f"over_{s // (cols * lines) + 1:02d}.jpg", quality=84)
print(f"{len(rows)} photos to choose from, {len(pick)} shown, one per {minutes - 1 or 'photo, no'} minutes, {-(-len(pick) // (cols * lines))} pages")

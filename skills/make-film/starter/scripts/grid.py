"""Sheets for measuring and judging. Usage: npm run py -- grid <id> <out name> <columns> p12,c12,e3   Draws a 10 x 10 grid over photos (read positions as fractions); cutouts stand on a loud plain colour."""
import sys
from PIL import Image, ImageDraw
from common import label, work as folder
W, name, cols, pics = folder(sys.argv[1]), sys.argv[2], int(sys.argv[3]), sys.argv[4].split(","); cw = 1980 // cols; F = label(15); cells = []
for n in pics:
    im = Image.open(W / "masters" / f"{n}.png"); im.thumbnail((cw - 6, 1100), Image.LANCZOS); bg = Image.new("RGB", im.size, (214, 40, 140)); bg.paste(im, (0, 0), im if im.mode == "RGBA" else None); d = ImageDraw.Draw(bg)
    for i in range(1, 10):
        x, y = im.width * i // 10, im.height * i // 10; c = (255, 255, 0) if i == 5 else (255, 255, 255)
        d.line((x, 0, x, im.height), c, 1); d.line((0, y, im.width, y), c, 1); d.text((x + 1, 0), str(i), c, F, stroke_width=2, stroke_fill=0); d.text((1, y), str(i), c, F, stroke_width=2, stroke_fill=0)
    d.text((14, 16), n, (255, 60, 60), label(24), stroke_width=3, stroke_fill="white"); cells.append(bg)
rows = [cells[i:i + cols] for i in range(0, len(cells), cols)]; S = Image.new("RGB", (cw * cols, sum(max(c.height for c in r) + 6 for r in rows)), "white"); y = 0
for r in rows:
    for i, c in enumerate(r): S.paste(c, (i * cw, y))
    y += max(c.height for c in r) + 6
S.save(W / "sheets" / f"{name}.jpg", quality=86); print(W / "sheets" / f"{name}.jpg", S.size)

"""Cut out buildings so lettering can stand behind them. Usage: npm run py -- film_props <id> n ..."""
import sys
import cv2, numpy as np
from PIL import Image
from common import cutter, work as folder
S = cutter(); from rembg import remove; d = folder(sys.argv[1]) / "masters"; W = Image.new("RGB", (1600, 320 * -(-len(sys.argv[2:]) // 4)), (170, 60, 120))
for i, n in enumerate(sys.argv[2:]):
    im = Image.open(f"{d}/p{n}.png").convert("RGB"); im.thumbnail((2140, 2140), Image.LANCZOS)
    m = np.asarray(remove(im, session=S, only_mask=True)).astype(np.float32) / 255; m = np.clip((m - .35) / .4, 0, 1)
    c, lab, st, _ = cv2.connectedComponentsWithStats((m > .5).astype(np.uint8)); big = st[1:, 4].max()
    for k in range(1, c):
        if st[k, 4] < big * .15: m[lab == k] = 0
    r = Image.fromarray(np.dstack([np.asarray(im), (m * 255).astype(np.uint8)]), "RGBA"); r.save(f"{d}/c{n}.png", compress_level=2); r.thumbnail((396, 316)); W.paste(r, (i % 4 * 400, i // 4 * 320), r)
import os; os.makedirs(f"{d}/../sheets", exist_ok=True); W.save(f"{d}/../sheets/props.jpg", quality=86)

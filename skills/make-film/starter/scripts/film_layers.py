"""Depth layers: soft cutouts plus a background with the people filled in. Usage: npm run py -- film_layers <id> n ..."""
import sys
import cv2, numpy as np
import pillow_heif
from PIL import Image, ImageDraw, ImageOps
from common import cutter, hide, index, level, options, work as folder
pillow_heif.register_heif_opener()
work = folder(sys.argv[1]); out = work / "masters"
def grade(a):
    a = a.astype(np.float32) / 255; s = a * a * (3 - 2 * a); a = a * .72 + s * .28; l = a.mean(2, keepdims=True)
    a = a + (1 - l) ** 3 * np.array([-.012, .004, .016]) + l ** 2 * np.array([.012, .006, -.012]); return (np.clip(a, 0, 1) * 255).astype(np.uint8)
idx = {r["n"]: r["file"] for r in index(work)}
er, crops, tilt, blur = (options(work, k) for k in ("erase", "crops", "tilt", "blur")); S = cutter(); from rembg import remove; out.mkdir(parents=True, exist_ok=True)
small = options(work, "small") or []  # photos with tiny people far away: ["37"]
for n in map(int, sys.argv[2:]):
    keep_small = str(n) in small
    im = ImageOps.exif_transpose(Image.open(idx[n])).convert("RGB"); im = level(im, tilt[str(n)]) if str(n) in tilt else im; im.thumbnail((2140, 2140), Image.LANCZOS)
    if (q := crops.get(str(n))): im = im.crop((int(im.width * q[0]), int(im.height * q[1]), int(im.width * q[2]), int(im.height * q[3])))
    W, H = im.size
    m = np.asarray(remove(im, session=S, only_mask=True)).astype(np.float32) / 255
    k = Image.new("L", im.size, 255); d = ImageDraw.Draw(k); f = max(W, H) / 1800
    for p in er.get(str(n), []): d.polygon([(x * f, y * f) for x, y in p], fill=0)
    m = np.clip((m - .3) / .55, 0, 1) * (np.asarray(k) / 255.)
    c, lab, st, _ = cv2.connectedComponentsWithStats((m > .5).astype(np.uint8)); big = st[1:, 4].max()
    for i in range(1, c):
        if st[i, 4] < (250 if keep_small else big * .12): m[lab == i] = 0
    m = np.minimum(m, cv2.GaussianBlur(cv2.erode(m, np.ones((3, 3))), (3, 3), 0) + .15 * m)
    g = np.asarray(hide(Image.fromarray(grade(np.asarray(im))), blur.get(str(n), []))); Image.fromarray(np.dstack([g, (m * 255).astype(np.uint8)]), "RGBA").save(out / f"c{n}.png", compress_level=2)
    if not keep_small:
        sc = 500 / max(W, H); sm = cv2.resize(g, None, fx=sc, fy=sc, interpolation=cv2.INTER_AREA); sk = cv2.resize(m, (sm.shape[1], sm.shape[0])); sk = cv2.dilate((sk > .05).astype(np.uint8), np.ones((7, 7)))
        fill = cv2.GaussianBlur(cv2.resize(cv2.inpaint(sm, sk, 5, cv2.INPAINT_TELEA), (W, H), interpolation=cv2.INTER_CUBIC), (0, 0), 3)
        a = cv2.GaussianBlur(cv2.dilate(m, np.ones((7, 7))), (0, 0), 2)[..., None]
        b = Image.fromarray((g * (1 - a) + fill * a).astype(np.uint8)); b.save(out / f"b{n}.png", compress_level=2)
    print(n, im.size, flush=True)

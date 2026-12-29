"""Grade photos and save lossless masters. Usage: npm run py -- film_photos <id> n,n,n   Writes work/<id>/masters/p<n>.png. Optional: work/<id>/crops.json {"12": [x0, y0, x1, y1]} and tilt.json {"12": -1.6}"""
import sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np
import pillow_heif
from PIL import Image, ImageOps
from common import hide, index, level, options, work as folder
pillow_heif.register_heif_opener()
work = folder(sys.argv[1]); out = work / 'masters'; crops, tilt, blur = (options(work, k) for k in ('crops', 'tilt', 'blur'))  # photo: part to keep, degrees to turn, areas to hide
def grade(im, n):
    a = np.asarray(im).astype(np.float32) / 255
    a = np.clip(a, 0, 1); s = a * a * (3 - 2 * a); a = a * .72 + s * .28
    l = a.mean(2, keepdims=True); a += (1 - l) ** 3 * np.array([-.012, .004, .016]) + l ** 2 * np.array([.012, .006, -.012])
    return Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))
def one(a):
    n, f = a; im = ImageOps.exif_transpose(Image.open(f)).convert("RGB"); im = level(im, tilt[str(n)]) if str(n) in tilt else im
    if (c := crops.get(str(n))): im = im.crop((int(im.width * c[0]), int(im.height * c[1]), int(im.width * c[2]), int(im.height * c[3])))
    im.thumbnail((2140, 2140), Image.LANCZOS); im = hide(grade(im, n), blur.get(str(n), []))
    im.save(out / f"p{n}.png", compress_level=2)
    return n, im.size
if __name__ == "__main__":
    out.mkdir(parents=True, exist_ok=True)
    idx = {r["n"]: r["file"] for r in index(work)}
    with ProcessPoolExecutor(6) as ex: print(list(ex.map(one, [(int(n), idx[int(n)]) for n in sys.argv[2].split(",")])))

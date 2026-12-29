"""Makes small areas of a photo unreadable (number plates, signs, faces of strangers): in the photo p<n>, its cutout c<n> and its background b<n>. Local, not generative.
The areas are kept in work/<id>/blur.json, and film_photos, film_layers and film_props hide them again whenever they run.
Usage: npm run py -- blur <id> <n> <radius> x0,y0,x1,y1 [x0,y0,x1,y1 ...]   (fractions of the photo as it is after its crop)"""
import json, sys
from PIL import Image
from common import hide, options, work as folder
if len(sys.argv) < 5: sys.exit(__doc__)
w, n, r = folder(sys.argv[1]), str(int(sys.argv[2])), float(sys.argv[3]); new = [[r, *map(float, b.split(","))] for b in sys.argv[4:]]
if any(len(a) != 5 or not (0 <= a[1] < a[3] <= 1 and 0 <= a[2] < a[4] <= 1) for a in new): sys.exit("An area is x0,y0,x1,y1 with fractions from 0 to 1, the smaller ones first")
if not (w / f"masters/p{n}.png").exists(): sys.exit(f"There is no p{n} yet. First: npm run py -- film_photos {sys.argv[1]} {n}")
keep = options(w, "blur"); keep[n] = keep.get(n, []) + [a for a in new if a not in keep.get(n, [])]; (w / "blur.json").write_text(json.dumps(keep, indent=1), encoding="utf-8")
for k in "pcb":
    if (f := w / f"masters/{k}{n}.png").exists():
        im = Image.open(f); im.load(); hide(im, new).save(f, compress_level=2); print(f, im.size)
if any((w / f"masters/{k}{n}.png").exists() for k in "gh"): print(f"The engraving of photo {n} was made before: run engrave again")

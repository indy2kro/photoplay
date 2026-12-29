"""Lifts the shadows of a master that is too dark, bright parts stay as they are. Run once after film_photos.py. Usage: npm run py -- lift <id> <n> <strength 0 to 1>"""
import sys
import numpy as np
from PIL import Image, ImageFilter
from common import work as folder
d, n, k = sys.argv[1], sys.argv[2], float(sys.argv[3]); f = folder(d) / f"masters/p{n}.png"; im = Image.open(f).convert("RGB"); a = np.asarray(im).astype(np.float32) / 255
l = np.asarray(im.convert("L").filter(ImageFilter.GaussianBlur(im.width / 60))).astype(np.float32) / 255  # smooth brightness, so that details keep their contrast
a = a * (1 + k * 2.2 * np.clip(1 - l / .5, 0, 1) ** 1.5)[..., None]; Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).save(f); print(f)

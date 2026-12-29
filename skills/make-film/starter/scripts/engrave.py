"""Turns a photo into an old engraving: lines that swell in the dark parts, on parchment. Local filter, no model. Writes g<n> (lines only) and h<n> (lines with a thin wash of colour).
Usage: npm run py -- engrave <id> <n>"""
import sys
import cv2, numpy as np
from common import work as folder
M = folder(sys.argv[1]) / 'masters'; n = sys.argv[2]; im = cv2.imread(str(M / f'p{n}.png')).astype(np.float32) / 255; h, w = im.shape[:2]
g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY); g = cv2.createCLAHE(2.6, (8, 6)).apply((g * 255).astype(np.uint8)).astype(np.float32) / 255; soft = cv2.bilateralFilter(g, 9, .16, 7); big = cv2.GaussianBlur(g, (0, 0), 26)
y, x = np.mgrid[0:h, 0:w].astype(np.float32); dark = np.clip((.93 - soft) / .9, 0, 1) ** 1.05
def screen(a, step, bend): u = (x * np.sin(a) + y * np.cos(a) + big * bend) / step; return np.abs((u % 1) - .5) * 2
def ink(s, d): return np.clip((d - s) * 5 + .5, 0, 1)  # soft edge of about a pixel
l = np.maximum(ink(screen(.12, 8.5, 90), dark * .9 - .06), ink(screen(-.95, 9, -70), (dark - .56) * 1.5))
e = cv2.GaussianBlur(g, (0, 0), 1.3) - cv2.GaussianBlur(g, (0, 0), 3.6); l = np.maximum(l, np.clip((-e - .02) * 26, 0, 1))[..., None]
rng = np.random.default_rng(3); paper = np.array([171, 217, 236], np.float32) / 255 * (1 + cv2.GaussianBlur(rng.normal(size=(h, w)).astype(np.float32), (0, 0), 1.2)[..., None] * .035); inkc = np.array([20, 38, 58], np.float32) / 255
def save(k, base): cv2.imwrite(str(M / f'{k}{n}.png'), (np.clip(base * (1 - l) + inkc * l, 0, 1) * 255).astype(np.uint8))
save('g', paper); wash = cv2.pyrMeanShiftFiltering((cv2.resize(im, (w // 3, h // 3)) * 255).astype(np.uint8), 14, 26).astype(np.float32) / 255; wash = cv2.GaussianBlur(cv2.resize(wash, (w, h)), (0, 0), 5); v = wash.max(2, keepdims=True); hue = wash / np.maximum(v, .05); save('h', paper * (.35 + .65 * hue) * (.86 + .2 * v))
print('ok', w, h)

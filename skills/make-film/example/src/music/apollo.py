"""A calm, warm piece for a diary: picked strings, long flute notes, a heartbeat of a drum. No samples."""
import sys
from synth import *
M = Mix(84, 24, seed=6)
CH = ["G2 D3 G3 B3 D4", "E2 B2 G3 B3 E4", "C3 G3 C4 E4 G4", "D3 A3 D4 F#4 A4"] * 4 + ["C3 G3 C4 E4 G4", "G2 D3 G3 B3 D4", "A2 E3 A3 C4 E4", "D3 A3 D4 F#4 A4"] * 2
for b, c in enumerate(CH):
    n = c.split()
    for i, k in enumerate((0, 2, 3, 4, 1, 3, 4, 3)): M.put(pluck(f(n[k]), .9, .9, 1.2), b * 4 + i * .5, (.3 if i in (0, 4) else .15) * (.8 if b < 4 else 1), -.3 + .08 * i, .4)
    if b >= 4: M.put(thump(62, .35, .15), b * 4, .3); M.put(thump(62, .3, .1), b * 4 + 2.5, .16)
A = "D5 3 B4 1|G4 2 A4 1 B4 1|E5 2.5 D5 .5 C5 1|D5 3 r 1"; B = "E5 2 G5 2|D5 2 B4 2|C5 1 D5 1 E5 1 C5 1|D5 3 r 1"
for bar, t in ((4, A), (8, A), (12, A), (16, B), (20, B)): M.line(t, bar, lambda a, d, c=None: flute(a, d, c, .05, .005), .15, .2, send=.8)
for bar, t in ((12, A), (16, B), (20, B)): M.line(t, bar, lambda a, d, c=None: bell(a * 2, 1.4), .045, -.4, send=.8)
M.save(sys.argv[1], 2.4, .6)

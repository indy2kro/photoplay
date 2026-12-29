"""A slow waltz for the Moon: music box, soft flute, plucked bass. No samples."""
import sys
from synth import *
M = Mix(100, 32, beats=3, seed=4)
def box(fr, d, to=None): return bell(fr, 1.5, ((1, 1), (3, .3), (6.2, .1)))
def pipe(fr, d, to=None): return flute(fr, d, to, .05, .006)
A = "E5 1 G5 1 E5 1|C5 2 r 1|D5 1 F5 1 D5 1|B4 2 r 1|C5 1 E5 1 G5 1|A5 1.5 G5 .5 F5 1|E5 1 D5 1 B4 1|C5 2 r 1"
B = "A5 1 E5 1 C5 1|A4 2 r 1|G5 1 D5 1 B4 1|G4 2 r 1|F5 1 A5 1 F5 1|E5 1 G5 1 E5 1|D5 1 F#5 1 A5 1|G5 1 r 2"
CA = ["C3 E4 G4", "A2 C4 E4", "D3 F4 A4", "G2 B3 F4", "C3 E4 G4", "F2 A3 C4", "G2 B3 F4", "C3 E4 G4"]; CB = ["A2 C4 E4", "A2 C4 E4", "G2 B3 D4", "G2 B3 D4", "F2 A3 C4", "C3 E4 G4", "D3 F#4 A4", "G2 B3 F4"]
for bar, tune, ch, fl in ((0, A, CA, 0), (8, A, CA, 1), (16, B, CB, 1), (24, A, CA, 1)):
    M.line(tune, bar, box, .2, .15, send=.6)
    if fl: M.line(tune, bar, lambda a, d, c=None: pipe(a / 2, d, c and c / 2), .1, -.3, send=.7)
    for b, c in enumerate(ch):
        lo, x, y = c.split(); q = (bar + b) * 3; M.put(pluck(f(lo), .9, .6, 1.3), q, .4, -.1, .3)
        for k in (1, 2): [M.put(pluck(f(n), .5, .8, .7), q + k, .1, p, .4) for n, p in ((x, -.25), (y, .25))]
        if fl: M.put(tick(.05, 90), q + 1, .05, .4); M.put(tick(.05, 90), q + 2, .035, .4)
M.save(sys.argv[1], 2.2, .55)

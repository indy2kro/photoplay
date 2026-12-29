"""Shared synthesiser for the film music: a mix that loops without a seam, a small room, plucked strings, bells and drums. No samples. Used by the scripts in src/music."""
import re, subprocess, tempfile, wave
from pathlib import Path
import numpy as np
from common import ffmpeg
SR = 44100; NM = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)
def f(n): return 440 * 2 ** ((NM[n[0]] + n.count("#") - n.count("b") + 12 * (int(n[-1]) + 1) - 69) / 12)
def T(d): return np.arange(int(SR * d)) / SR
class Mix:
    def __init__(s, bpm, bars, beats=4, seed=5): s.B = 60 / bpm; s.beats = beats; s.N = int(round(bars * beats * s.B * SR)); s.dry = np.zeros((s.N, 2)); s.wet = np.zeros((s.N, 2)); s.rng = np.random.default_rng(seed)
    def put(s, x, beat, g, pan=0., send=.35):
        i = (int(beat * s.B * SR) + np.arange(len(x))) % s.N; p = (pan + 1) * np.pi / 4; st = np.stack([x * np.cos(p), x * np.sin(p)], 1) * g; np.add.at(s.dry, i, st); np.add.at(s.wet, i, st * send)
    def line(s, txt, bar0, fn, g, pan=0., gap=.94, send=.4):  # "D4 1.5 r .5 A4>G4 2|..." one bar between bars, a slide with >
        for b, bar in enumerate(txt.split("|")):
            at = 0.
            for a, c, d in re.findall(r"(r|[A-G][#b]?\d)(?:>([A-G][#b]?\d))? ([\d.]+)", bar):
                d = float(d)
                if a != "r": s.put(fn(f(a), d * s.B * gap, f(c)) if c else fn(f(a), d * s.B * gap), (bar0 + b) * s.beats + at, g, pan, send)
                at += d
            assert abs(at - s.beats) < .01, (bar0 + b, bar, at)
    def save(s, out, room=1.9, wet=.6, drive=1.6, rate="128k"):
        ir = np.stack([s.rng.normal(size=int(SR * room)) * np.exp(-T(room) * 6.8 / room) for _ in (0, 1)], 1); ir = sum(np.roll(ir, k, 0) for k in range(5)) / 5; ir[:int(.018 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum(0))
        m = s.dry + np.fft.irfft(np.fft.rfft(s.wet, axis=0) * np.fft.rfft(ir, s.N, axis=0), s.N, axis=0) * wet; m = np.tanh(m / np.abs(m).max() * drive); m *= .82 / np.abs(m).max(); pad = int(.25 * SR); o = np.vstack([m[-pad:], m, m[:pad]])
        with tempfile.TemporaryDirectory() as d:
            w = str(Path(d) / "a.wav")
            with wave.open(w, "wb") as h: h.setnchannels(2); h.setsampwidth(2); h.setframerate(SR); h.writeframes((o * 32767).astype("<i2").tobytes())
            subprocess.run([ffmpeg(), "-y", "-loglevel", "error", "-i", w, "-b:a", rate, "-map_metadata", "-1", out], check=True)
        print(out, "loop", s.N / SR, "rms", round(m.std(), 3), "parts", [round(float(x.std()), 2) for x in np.array_split(m, 14)], round(Path(out).stat().st_size / 1e6, 2), "MB")
def pluck(fr, d, bright=1., body=1.):  # a plucked string: every overtone dies at its own speed
    t = T(max(d, .3) + .5); return sum(np.sin(2 * np.pi * fr * k * t * np.sqrt(1 + .00025 * k * k) + k) * np.exp(-t * (1.6 / body + (.9 + .55 * k) / bright)) * abs(np.sin(np.pi * k * .19)) / k ** .8 for k in range(1, 16) if fr * k < 9000) * np.minimum(1, t / .0025) * np.clip((t[-1] - t) / .08, 0, 1)
def flute(fr0, d, fr1=None, breath=.05, vib=.006, rng=np.random.default_rng(2)):
    t = T(d); fr1 = fr1 or fr0; q = np.clip(t / d, 0, 1); q = q * q * (3 - 2 * q); fr = fr0 * (fr1 / fr0) ** q * (1 + vib * np.sin(2 * np.pi * 5.1 * t) * np.clip((t - .18) / .3, 0, 1)); ph = 2 * np.pi * np.cumsum(fr) / SR
    n = rng.normal(size=len(t)); n = np.convolve(n, np.ones(5) / 5, "same"); return (np.sin(ph) + .28 * np.sin(2 * ph) + .1 * np.sin(3 * ph) + breath * n) * np.clip(t / .06, 0, 1) * np.clip((d - t) / .1, 0, 1)
def bell(fr, d=1.6, parts=((1, 1), (2.76, .5), (5.4, .28), (8.93, .12))): t = T(d); return sum(a * np.sin(2 * np.pi * fr * k * t) * np.exp(-t * (2.4 + 1.6 * k)) for k, a in parts if fr * k < 15000) * np.minimum(1, t / .001)
def thump(lo, d=.4, hit=.6, rng=np.random.default_rng(3)): t = T(d); return np.sin(2 * np.pi * (lo * t + 1.3 * (1 - np.exp(-t * 26)))) * np.exp(-t * 9) + np.convolve(rng.normal(size=len(t)), np.ones(9) / 9, "same") * np.exp(-t * 60) * hit
def tick(d=.07, k=75, rng=np.random.default_rng(4)): t = T(d); return np.diff(rng.normal(size=len(t) + 1)) * np.exp(-t * k)

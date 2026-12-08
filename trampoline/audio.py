import numpy as np, soundfile as sf, json
from scipy import signal
SR = 44100
import json as _j, os as _os
WARP = _j.load(open('audio/warp.json')) if _os.path.exists('audio/warp.json') else None
def toNew(x):
    if not WARP: return x
    A = WARP['anchors']
    if x <= A[0][0]: return x - A[0][0] + A[0][1]
    for i in range(len(A) - 1):
        if x <= A[i + 1][0]: k = (x - A[i][0]) / (A[i + 1][0] - A[i][0]); return A[i][1] + k * (A[i + 1][1] - A[i][1])
    return x - A[-1][0] + A[-1][1]
DUR = (WARP['new_end'] + 0.6 if WARP else 37.4) + 0.6
N = int(DUR * SR)
rng = np.random.default_rng(3)
def T(n): return np.arange(n) / SR
def env(n, a=.005, d=.2, curve=4):
    t = T(n); e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-np.maximum(0, t - a) * curve / max(d, 1e-4)); return e
def place(buf, x, at, g=1.0):
    i = int(toNew(at) * SR); j = min(len(buf), i + len(x))
    if i < 0 or i >= len(buf): return
    buf[i:j] += x[:j - i] * g
def bp(x, lo, hi, order=2):
    b, a = signal.butter(order, [lo / (SR / 2), min(hi / (SR / 2), .99)], 'band'); return signal.lfilter(b, a, x)
def lp(x, f, order=2):
    b, a = signal.butter(order, f / (SR / 2), 'low'); return signal.lfilter(b, a, x)
def hp(x, f, order=2):
    b, a = signal.butter(order, f / (SR / 2), 'high'); return signal.lfilter(b, a, x)

# ---------------- SFX ----------------
def whoosh(dur=.35, up=True):
    n = int(dur * SR); x = rng.standard_normal(n); t = T(n)
    lo, hi = bp(x, 250, 1200), bp(x, 1500, 6000); k = np.linspace(0, 1, n) if up else np.linspace(1, 0, n)
    e = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.5
    return (lo * (1 - k) + hi * k) * e * 1.6
def thud(f0=70, dur=.35, g=1):
    n = int(dur * SR); t = T(n); f = f0 * (1 + 1.5 * np.exp(-t * 30))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 12)
    x += lp(rng.standard_normal(n), 900) * np.exp(-t * 40) * .6
    return x * g
def clang(f0=520, dur=1.0):
    n = int(dur * SR); t = T(n); x = np.zeros(n)
    for k, (r, a, d) in enumerate([(1, 1, 5), (2.76, .6, 7), (5.4, .4, 10), (8.9, .25, 14), (1.5, .5, 6)]):
        x += a * np.sin(2 * np.pi * f0 * r * t + k) * np.exp(-t * d)
    x += hp(rng.standard_normal(n), 2000) * np.exp(-t * 60) * .8
    return x * .5 + thud(90, dur, .7)[:n]
def pluck(f, dur=.5, bright=.5):
    n = int(dur * SR); p = int(SR / f); buf = rng.uniform(-1, 1, p); out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]; buf[i % p] = bright * buf[i % p] + (1 - bright) * .5 * (buf[i % p] + buf[(i + 1) % p]) * .996 if False else .5 * (buf[i % p] + buf[(i + 1) % p]) * .995
    return out
def chime(f=1760, dur=.8):
    n = int(dur * SR); t = T(n)
    return (np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 2.01 * t) + .3 * np.sin(2 * np.pi * f * 3 * t)) * np.exp(-t * 6) * np.minimum(1, t / .003) * .5
def sparkle_sfx():
    out = np.zeros(int(.7 * SR))
    for i, f in enumerate([2093, 2637, 3136, 4186]): place(out, chime(f, .5) * .5, i * .05)
    return out
def tick(): n = int(.04 * SR); t = T(n); return hp(rng.standard_normal(n), 3000) * np.exp(-t * 200) * .8 + np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 150) * .4
def pop(f=600):
    n = int(.12 * SR); t = T(n); fr = f * (1 + 2 * t * 10); return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 40)
def boing(f=220, dur=.5):
    n = int(dur * SR); t = T(n); fr = f * (1 + .35 * np.sin(2 * np.pi * 9 * t) * np.exp(-t * 3)) * (1 + t)
    return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 5) * .6
def tweet():
    out = np.zeros(int(1.2 * SR))
    for i in range(4):
        n = int(.1 * SR); t = T(n); fr = 3200 + 900 * np.sin(2 * np.pi * 30 * t)
        place(out, np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.sin(np.pi * t / .1) * .25, i * .25)
    return out
def scribble(dur=.18):
    n = int(dur * SR); t = T(n); return bp(rng.standard_normal(n), 1500, 6000) * (0.5 + .5 * np.sin(2 * np.pi * 30 * t)) * np.sin(np.pi * t / dur) * .5
def riser(dur=2.8):
    n = int(dur * SR); t = T(n); f = 200 * (2 ** (t / dur * 2.5))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * .3 + bp(rng.standard_normal(n), 800, 5000) * .3 * (t / dur)
    return x * (t / dur) ** 2
def waves(dur):
    n = int(dur * SR); t = T(n); x = lp(rng.standard_normal(n), 700, 2)
    return x * (0.5 + .5 * np.sin(2 * np.pi * t / 4.5) ** 2) * .5
def heartbeat():
    out = np.zeros(int(.8 * SR)); place(out, thud(55, .3, .8), 0); place(out, thud(50, .3, .6), .22); return out



# ---- extra SFX for the cat reel ----
def creak(dur=1.2, f0=90, up=True):
    n = int(dur * SR); t = T(n); f = f0 * (1 + (.6 if up else -.3) * t / dur)
    saw = 2 * ((np.cumsum(f) / SR) % 1) - 1
    am = .5 + .5 * np.sign(np.sin(2 * np.pi * (14 + 10 * t / dur) * t))
    return bp(saw * am, 120, 2500) * np.sin(np.pi * t / dur) * .7
def lerp_(a, b, k): return a + (b - a) * k
def whistle(dur=2.6, f0=1500, f1=500):   # cartoon falling whistle
    n = int(dur * SR); t = T(n); f = f0 * (f1 / f0) ** (t / dur)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, t / .2) * np.minimum(1, (dur - t) / .1) * .35
def meow(dur=.4, f0=700, peak=1000, end=800):
    n = int(dur * SR); t = T(n); k = t / dur
    f = np.where(k < .4, f0 + (peak - f0) * (k / .4), peak + (end - peak) * ((k - .4) / .6))
    ph = 2 * np.pi * np.cumsum(f) / SR; src = sum(np.sin(h * ph) / h for h in range(1, 12))
    v = bp(src, 800, 1500) * (1 - k) + bp(src, 1200, 3000) * k
    return v * np.minimum(1, t / .03) * np.minimum(1, (dur - t) / .1) * 1.2
def slosh(dur=1.1):
    n = int(dur * SR); t = T(n); return lp(rng.standard_normal(n), 600) * (.5 + .5 * np.sin(2 * np.pi * 5 * t / 1.6) ** 2) * np.sin(np.pi * t / dur) * .8
def shimmer(dur=1.0):
    out = np.zeros(int(dur * SR) + SR)
    for i in range(10): place(out, chime(1200 * 2 ** (i / 10), .5) * .25, i * dur / 10)
    return out
def shutter():
    n = int(.12 * SR); t = T(n); x = hp(rng.standard_normal(n), 1500) * (np.exp(-t * 80) + .7 * np.exp(-np.maximum(0, t - .06) * 90) * (t > .06))
    return x * .8
def projector(dur):
    out = np.zeros(int(dur * SR)); tt = 0.0
    while tt < dur: place(out, tick() * .5, tt); tt += 1 / 18
    return lp(out, 3500)
def poof():
    n = int(.25 * SR); t = T(n); return bp(rng.standard_normal(n), 300, 1800) * np.exp(-t * 14) * np.minimum(1, t / .01) * .7


def boingy(f=180, dur=.7):   # trampoline spring twang
    n = int(dur * SR); t = T(n); fr = f * (1 + .5 * np.exp(-t * 6)) * (1 + .08 * np.sin(2 * np.pi * 14 * t) * np.exp(-t * 4))
    return (np.sin(2 * np.pi * np.cumsum(fr) / SR) + .3 * np.sin(4 * np.pi * np.cumsum(fr) / SR)) * np.exp(-t * 4.5) * .6
def wind(dur):
    n = int(dur * SR); t = T(n); return bp(rng.standard_normal(n), 300, 1600) * np.minimum(1, t / .4) * np.minimum(1, (dur - t) / .3) * .5
def fill(dur, f0=200, f1=900):   # energy-bar filling hum
    n = int(dur * SR); t = T(n); f = f0 * (f1 / f0) ** (t / dur)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * .4 + bp(rng.standard_normal(n), 600, 3000) * .15) * np.sin(np.pi * t / dur) ** .5
def hiss(dur):
    n = int(dur * SR); t = T(n); return hp(rng.standard_normal(n), 2500) * np.minimum(1, t / .1) * np.minimum(1, (dur - t) / .5) * .4
def poof():
    n = int(.25 * SR); t = T(n); return bp(rng.standard_normal(n), 300, 1800) * np.exp(-t * 14) * np.minimum(1, t / .01) * .7

sfx = np.zeros(N)
for b in [3.44, 6.32, 9.92, 13.04, 19.04, 24.88, 30.16, 34.88, 38.16]: place(sfx, whoosh(.45), b - .2, .16)
place(sfx, whoosh(.3), 16.52, .2)
# A: rooftop, the dashed path down, the question mark
place(sfx, wind(3.4), 0, .18); place(sfx, whoosh(1.0, False), .8, .3); place(sfx, pop(640), 1.4, .35); place(sfx, boing(320, .45), 2.5, .4)
# B: floors light up, 30 m
for i in range(10): place(sfx, tick(), 3.64 + i * .08, .35)
place(sfx, riser(.5), 4.94, .25); place(sfx, pop(520), 5.36, .45); place(sfx, pop(600), 3.79, .3)
# C: freefall, speedometer climbs
place(sfx, wind(3.5), 6.32, .5); place(sfx, fill(1.7, 150, 700), 6.62, .3); place(sfx, pop(700), 8.17, .45)
# D: energy bar fills
place(sfx, fill(1.1, 120, 600), 10.2, .45); place(sfx, thud(60, .4, .6), 11.3, .4); place(sfx, pop(520), 10.4, .45); place(sfx, pop(640), 11.82, .3)
# E: backyard bounce
for k in range(5): place(sfx, boingy(260, .5), 13.04 + .8 * k - .02, .25)
place(sfx, pop(620), 13.54, .35); place(sfx, pop(560), 13.64, .3); place(sfx, pop(780), 15.76, .45)
# F: thirty blocks stack
for i in range(30): place(sfx, tick(), 16.79 + i * .042, .25)
place(sfx, pop(480), 17.92, .5); place(sfx, chime(1046, .8), 17.95, .25)
# G: Olympic trampoline, a quarter
for k in range(4): place(sfx, boingy(150, .8), 19.04 + 1.818 * k, .3)
place(sfx, pop(600), 19.64, .35); place(sfx, pop(560), 21.74, .35); place(sfx, fill(.6, 300, 500), 22.04, .25); place(sfx, pop(820), 24.08, .45); place(sfx, boing(200, .5), 24.24, .3)
# H: landing, mat to the floor, thirty weights
place(sfx, whoosh(.8, False), 24.9, .35); place(sfx, boingy(110, .9), 25.6, .55); place(sfx, thud(50, .5, 1), 25.95, .6)
place(sfx, pop(520), 25.6, .35)
for i in range(30): place(sfx, thud(140, .08, .5), 27.88 + i * .035, .3)
place(sfx, pop(460), 28.48, .5)
# I: the spring stores and gives back
place(sfx, pop(640), 31.6, .45); place(sfx, creak(1.0, 90), 32.06, .4); place(sfx, pop(560), 33.12, .35)
place(sfx, boingy(200, .8), 33.86, .55); place(sfx, pop(720), 33.84, .35)
# J: flung back up
place(sfx, creak(.9, 80), 34.98, .4); place(sfx, boingy(160, 1.0), 35.88, .7); place(sfx, whoosh(1.2), 35.9, .45); place(sfx, pop(780), 36.4, .45)
# K: airbag catches and vents
place(sfx, whoosh(1.0, False), 38.36, .35); place(sfx, thud(55, .5, .5), 39.55, .4); place(sfx, poof(), 39.6, .6)
place(sfx, hiss(2.6), 39.8, .45); place(sfx, pop(560), 39.16, .35); place(sfx, pop(760), 40.16, .5); place(sfx, sparkle_sfx(), 40.2, .35)
place(sfx, pop(600), 41.46, .35); place(sfx, pop(680), 42.26, .35)
music = np.zeros(N); plk_cache = {}
def midi(m): return 440 * 2 ** ((m - 69) / 12)
BEAT = 60 / 104
def pizz(m, dur=.45, g=1.0):
    k = ('pz', m, round(dur, 2))
    if k not in plk_cache:
        x = pluck(midi(m), dur); n = len(x); t = T(n)
        x = bp(x, 180, 3500) * np.exp(-t * 7) + bp(rng.standard_normal(n), 1500, 5000) * np.exp(-t * 300) * .15
        plk_cache[k] = x / (np.max(np.abs(x)) + 1e-9)
    return plk_cache[k] * g
def glock(m, dur=1.2, g=1.0):
    n = int(dur * SR); t = T(n); f = midi(m)
    x = (np.sin(2 * np.pi * f * t) + .35 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 6) + .15 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 12))
    return x * np.exp(-t * 3.5) * np.minimum(1, t / .002) * .5 * g
def reed(m, dur=.22, g=1.0):
    n = int(dur * SR); t = T(n); f = midi(m); ph = (f * t) % 1
    x = lp(np.sign(np.sin(2 * np.pi * ph)) * .6 + (2 * ph - 1) * .4, 900)
    return x * np.minimum(1, t / .015) * np.exp(-t * 6) * np.minimum(1, (dur - t) / .03) * .5 * g
def strings(ms, dur, g=1.0):
    n = int(dur * SR); t = T(n); x = np.zeros(n)
    for m in ms:
        for d in (-.004, 0, .005):
            ph = np.cumsum(midi(m) * (1 + d) * (1 + .003 * np.sin(2 * np.pi * 5 * t))) / SR; x += 2 * (ph % 1) - 1
    x = lp(x / (len(ms) * 3), 1100); e = np.minimum(1, t / .5) * np.minimum(1, (dur - t) / .5)
    return x * e * g
# progressions (root, chord tones) in midi
DM = [(38, (62, 65, 69)), (43, (62, 67, 71)), (38, (62, 65, 69)), (45, (61, 64, 67))]   # Dm G Dm A7
DMAJ = [(38, (62, 66, 69)), (43, (62, 67, 71)), (45, (61, 64, 69)), (38, (62, 66, 69))]  # D G A D
motif = [(0, 74), (.5, 77), (1, 81), (2, 79), (2.5, 77), (3, 76)]  # glock line over 1 bar
def playful(t0, t1, prog, g=1.0, glock_on=True, stabs=True):
    t = t0; bar = 0
    while t < t1 - .05:
        root, ch = prog[bar % 4]
        place(music, pizz(root, .5, .9), t, g); place(music, pizz(root + 7, .5, .7), t + 2 * BEAT, g)
        if stabs:
            for bt in (1, 3): 
                for m in ch: place(music, pizz(m - 12, .3, .28), t + bt * BEAT, g)
        if glock_on and bar % 2 == 0:
            for (bt, m) in motif:
                mm = m if prog is DM else m + (1 if m % 12 in (5,) else 0)
                if t + bt * BEAT < t1: place(music, glock(mm, 1.0, .35), t + bt * BEAT, g)
        t += 4 * BEAT; bar += 1
def sneak(t0, t1, g=1.0):
    steps = [38, 38, 41, 40, 39, 38, 36, 37]
    t = t0; i = 0
    while t < t1 - .05:
        place(music, reed(steps[i % 8] + 12, .2, .8), t, g); place(music, pizz(steps[i % 8], .35, .6), t, g)
        t += BEAT * (1 if i % 2 == 0 else 1); i += 1

END = (WARP['new_end'] if WARP else 43.2)
# A-C: suspense: low pad, ticking plucks, glock question
place(music, strings((50, 57, 62, 65), 3.5, .3), 0); place(music, strings((48, 55, 60, 64), 3.0, .3), 3.4)
sneak(3.44, 6.3, .5)
place(music, strings((46, 53, 58, 62), 3.7, .35), 6.3)
for k, m in enumerate([62, 65, 69, 72, 74, 77]): place(music, glock(m, .7, .22), 6.6 + k * .28)
# D-H: the numbers: playful pizzicato, then darker under the 30x weight
playful(9.92, 24.88, DMAJ, .6, glock_on=False)
place(music, strings((50, 57, 62, 66), 7.0, .2), 9.92); place(music, strings((47, 54, 59, 62), 8.0, .2), 16.64)
for (bt, m) in motif: place(music, glock(m + 3, 1.0, .25), 17.95 + bt * BEAT * .5)
place(music, strings((50, 53, 57, 62), 5.3, .35), 24.88)
for k in range(10): place(music, pizz([38, 37][k % 2], .5, .5), 25.0 + k * BEAT)
# I-J: springy, bouncy
playful(30.16, 38.16, DMAJ, .7)
# K: resolution
place(music, strings((50, 57, 62, 66, 69), END - 38.16 + .3, .35), 38.16)
for k, m in enumerate([62, 66, 69, 74, 78, 81, 86]): place(music, glock(m, .9, .22 + k * .02), 40.16 + k * .08)
for m in (62, 66, 69, 74): place(music, pizz(m - 12, .9, .5), END - .4); place(music, glock(m + 12, 1.4, .25), END - .4)
music = lp(music, 6000)

# ---------------- VO + mix ----------------
vo, vsr = sf.read('audio/vo.wav')
if vo.ndim > 1: vo = vo.mean(1)
vo = signal.resample_poly(vo, SR, vsr)
vo = hp(vo, 90)
# gentle compression
envv = np.abs(signal.hilbert(vo)); envv = lp(envv, 20)
gain = np.where(envv > .15, (.15 / np.maximum(envv, 1e-6)) ** .4, 1.0); vo = vo * gain
vo = vo / np.max(np.abs(vo)) * .9
VO = np.zeros(N); VO[:min(N, len(vo))] = vo[:N]
# duck music under VO
venv = lp(np.abs(VO), 6); vtrack = np.clip(venv / .05, 0, 1)
duck = 1 - .55 * vtrack
mixL = VO * 1.0 + music * .22 * duck + sfx * .7
mixR = mixL.copy()
out = np.stack([mixL, mixR], 1)
fade = np.ones(N); fl = int(.5 * SR); fade[-fl:] = np.linspace(1, 0, fl); out *= fade[:, None]
pk = np.max(np.abs(out)); out = out / pk * .89
sf.write('audio/mix.wav', out, SR)
print('done', out.shape, 'rms dB', 20 * np.log10(np.sqrt(np.mean(out ** 2))))

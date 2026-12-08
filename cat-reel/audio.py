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

sfx = np.zeros(N)
for b in [3.92, 7.76, 9.2, 11.92, 19.36, 22.4, 25.76, 30.16]: place(sfx, whoosh(.45), b - .2, .16)   # soft crossfades
for b in [15.84, 32.88]: place(sfx, whoosh(.3), b - .12, .2)
# A: drop, twist, land, feet first
place(sfx, whistle(2.7), .05, .45); place(sfx, whoosh(.5), 1.05, .35); place(sfx, whoosh(.5), 1.55, .35)
place(sfx, thud(70, .4, 1), 2.75, .6); place(sfx, pop(500), 2.77, .3); place(sfx, chime(1046, .8), 2.8, .3)
place(sfx, pop(700), 3.0, .45); place(sfx, sparkle_sfx(), 3.05, .35)
# B: a physics puzzle, paws push on nothing
place(sfx, pop(560), 4.17, .4)
for i in range(4): place(sfx, poof(), 5.42 + i * .18, .45)
place(sfx, pop(620), 5.52, .4); place(sfx, boing(210, .5), 5.9, .25)
# C: the question mark
place(sfx, boing(320, .45), 7.9, .4); place(sfx, chime(1568, .8), 7.95, .25)
# D: inner ear
place(sfx, pop(640), 9.7, .35); place(sfx, pop(520), 9.95, .4); place(sfx, slosh(1.2), 10.0, .45); place(sfx, pop(700), 10.2, .35)
place(sfx, whistle(.45, 1200, 500), 11.38, .35); place(sfx, pop(480), 11.42, .4)
# E: bends in the middle, two halves
place(sfx, pop(600), 12.22, .4); place(sfx, creak(.6, 120), 12.17, .3); place(sfx, pop(580), 12.42, .35)
place(sfx, pop(660), 13.6, .4); place(sfx, pop(760), 14.16, .4); place(sfx, whoosh(.4), 14.92, .3)
# F: front legs tucked, front half spins
place(sfx, scribble(.15), 16.15, .4); place(sfx, pop(620), 16.44, .4)
place(sfx, whoosh(1.2), 17.55, .55); place(sfx, pop(700), 17.74, .4); place(sfx, chime(1318, .7), 18.85, .25)
# G: back legs tucked, back half follows
place(sfx, scribble(.15), 19.62, .4); place(sfx, pop(600), 19.71, .4)
place(sfx, whoosh(1.0), 20.86, .55); place(sfx, pop(720), 21.21, .4); place(sfx, chime(1568, .8), 21.9, .3)
# H: flexible spine (x-ray shimmer, vertebrae clicking)
place(sfx, shimmer(.8), 22.9, .35); place(sfx, pop(640), 23.45, .4)
for i in range(10): place(sfx, tick(), 23.5 + i * .11, .25)
place(sfx, pop(560), 24.1, .35)
# I: 1894, Marey's camera
place(sfx, projector(4.3), 25.8, .22); place(sfx, whoosh(.6), 25.8, .3); place(sfx, pop(480), 25.96, .45)
for tt in [26.5, 26.9, 27.3]: place(sfx, shutter(), tt, .4)
place(sfx, pop(640), 27.46, .4); place(sfx, pop(720), 28.06, .35)
# J: kittens, 7 weeks
place(sfx, pop(700), 30.36, .4); place(sfx, meow(), 30.55, .35)
for i in range(3): place(sfx, whoosh(.35), 30.3 + i * 1.3, .2)
place(sfx, pop(560), 31.86, .45); place(sfx, sparkle_sfx(), 31.9, .35)
# K: the four steps drop in, feet first
for i in range(4): place(sfx, whoosh(.3), 32.98 + i * .38, .25); place(sfx, pop(520 + 80 * i), 33.08 + i * .38, .4)
place(sfx, thud(80, .35, .7), 34.6, .4); place(sfx, pop(760), 34.98, .5); place(sfx, sparkle_sfx(), 35.02, .4); place(sfx, chime(1046, 1.2), 35.0, .3)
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

END = (WARP['new_end'] if WARP else 36.4)
# A-C: curious opening: soft pad, sparse plucks, glock motif
place(music, strings((50, 57, 62, 65), 3.9, .3), 0)
for (bt, m) in motif: place(music, glock(m, 1.0, .28), .3 + bt * BEAT * .6)
for k in range(5): place(music, pizz([38, 45][k % 2], .5, .45), .1 + k * BEAT * 1.5)
place(music, strings((50, 57, 62, 65), 3.9, .3), 3.9)
sneak(4.0, 7.6, .55)
place(music, glock(81, 1.4, .4), 7.9); place(music, glock(86, 1.4, .3), 8.25)
# D-G: the explanation: light, bouncy pizzicato in D major, glock runs on each spin
playful(9.2, 22.4, DMAJ, .65, glock_on=False)
place(music, strings((50, 57, 62, 66), 6.5, .22), 9.2); place(music, strings((47, 54, 59, 62), 6.7, .22), 15.7)
for k, m in enumerate([62, 66, 69, 74, 78, 81]): place(music, glock(m, .8, .25), 17.6 + k * .2)
for k, m in enumerate([64, 69, 73, 76, 81, 85]): place(music, glock(m, .8, .25), 20.9 + k * .17)
# H-I: wonder: warm pad and slow glock
place(music, strings((50, 57, 62, 66, 69), 3.4, .35), 22.4)
for k, m in enumerate([74, 78, 81, 78]): place(music, glock(m, 1.2, .25), 22.6 + k * .75)
place(music, strings((47, 54, 59, 62), 4.4, .3), 25.76)
for k in range(9): place(music, pizz([35, 42, 47][k % 3], .5, .4), 25.8 + k * BEAT)
# J-K: bright payoff and a final chord
playful(30.16, END - .5, DMAJ, .85)
for k, m in enumerate([62, 66, 69, 74, 78, 81, 86]): place(music, glock(m, .9, .22 + k * .02), 34.95 + k * .08)
place(music, strings((50, 57, 62, 66), 1.6, .5), END - .4)
for m in (62, 66, 69, 74): place(music, pizz(m - 12, .9, .5), END - .3); place(music, glock(m + 12, 1.4, .25), END - .3)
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

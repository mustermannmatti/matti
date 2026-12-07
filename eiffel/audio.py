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


# ---- extra SFX for the Eiffel reel ----
def knock(f=900):  # knuckle on iron girder
    return clang(f, .45) * np.exp(-T(int(.45 * SR)) * 6)
def creak(dur=1.2, f0=90, up=True):
    n = int(dur * SR); t = T(n); f = f0 * (1 + (.6 if up else -.3) * t / dur)
    saw = 2 * ((np.cumsum(f) / SR) % 1) - 1
    am = .5 + .5 * np.sign(np.sin(2 * np.pi * (14 + 10 * t / dur) * t))  # stick-slip
    return bp(saw * am, 120, 2500) * np.sin(np.pi * t / dur) * .7
def sizzle(dur=1.6):
    n = int(dur * SR); t = T(n); x = hp(rng.standard_normal(n), 4000) * .25
    crk = (rng.random(n) < 40 / SR).astype(float); x += hp(np.convolve(crk, np.exp(-np.arange(200) / 30)), 2000)[:n] * .6
    return x * np.minimum(1, t / .3) * np.minimum(1, (dur - t) / .3)
def rattle(dur=3.4):  # atoms jiggling, speeding up
    out = np.zeros(int(dur * SR)); tt = 0.0
    while tt < dur:
        k = tt / dur; place(out, pop(900 + 500 * rng.random()) * (.15 + .35 * k), tt); tt += lerp_(.16, .035, k)
    return out
def lerp_(a, b, k): return a + (b - a) * k
def wind(dur):
    n = int(dur * SR); t = T(n); x = bp(rng.standard_normal(n), 300, 1400)
    return x * (.5 + .5 * np.sin(2 * np.pi * t / 2.3) ** 2) * np.minimum(1, t / .4) * np.minimum(1, (dur - t) / .4) * .6
def deflate(f=500, dur=.5):
    n = int(dur * SR); t = T(n); fr = f * (1 - .6 * t / dur)
    return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 3) * .5
def squeak(f=1600):
    n = int(.15 * SR); t = T(n); fr = f * (1 + 1.2 * t / .15)
    return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.sin(np.pi * t / .15) * .4
def birds(dur):
    out = np.zeros(int(dur * SR)); tt = .3
    while tt < dur - 1.2: place(out, tweet(), tt, .5 + .5 * rng.random()); tt += 1.4 + rng.random() * 1.5
    return out

sfx = np.zeros(N)
for w in [4.65, 7.75, 14.25, 24.5, 31.45, 35.8, 40.4]: place(sfx, whoosh(.36), w - .22, .35)   # whip transitions
for c in [9.6, 20.1, 28.1]: place(sfx, thud(110, .12, .5), c)                                     # hard cuts
# A hook: summer Paris, the tower stretches twice
place(sfx, birds(4.6), 0, .18)
place(sfx, creak(1.4, 80), .8, .5); place(sfx, pop(650), 1.0, .35)
place(sfx, creak(.6, 110), 3.0, .45); place(sfx, boing(240, .45), 3.25, .35); place(sfx, pop(800), 3.2, .4)
# B knock on the girder, smug "same size?"
for k in [5.425, 5.774, 6.123]: place(sfx, knock(880), k, .45)
place(sfx, pop(520), 6.25, .4)
# C hot bar sizzles and grows
place(sfx, sizzle(1.6), 7.95, .35); place(sfx, creak(1.2, 140), 7.95, .3); place(sfx, pop(700), 8.65, .4); place(sfx, chime(1320, .6), 8.7, .2)
# D atoms jiggle faster as it heats
place(sfx, pop(600), 10.3, .35); place(sfx, rattle(3.4), 9.9, .6); place(sfx, whoosh(.4), 11.8, .25)
# E 1 metre, +1 degree, magnifier
place(sfx, pop(560), 14.55, .35); place(sfx, sizzle(.7), 15.95, .2); place(sfx, pop(760), 16.05, .4)
place(sfx, whoosh(.4), 17.2, .3); place(sfx, sparkle_sfx(), 17.45, .3)
# F tiny ... then tilt up the 324 m tower
place(sfx, squeak(), 20.3, .35); place(sfx, riser(2.2), 21.45, .3)
place(sfx, scribble(.5), 22.05, .3); place(sfx, thud(55, .5, .8), 22.35, .55); place(sfx, pop(500), 22.35, .35)
# G1 winter vs summer, thermometer climbs
place(sfx, wind(3.6), 24.5, .22); place(sfx, pop(620), 25.0, .4)
for i in range(12): place(sfx, tick(), 24.9 + i * .18, .25)
place(sfx, pop(450), 26.1, .35); place(sfx, sizzle(.5), 27.05, .2); place(sfx, pop(780), 27.1, .35)
# G2 the sum: three rows, line, ≈ 15 cm, ruler
for i, tt in enumerate([28.1, 28.35, 28.6]): place(sfx, pop(520 + 90 * i), tt, .35)
place(sfx, scribble(.25), 29.0, .5); place(sfx, thud(70, .4, .7), 29.35, .5); place(sfx, sparkle_sfx(), 29.4, .35)
for i in range(6): place(sfx, tick(), 29.95 + i * .1, .25)
place(sfx, creak(.6, 150), 30.3, .3)
# H uneven heat: the 15 cm gets crossed out
place(sfx, pop(560), 31.75, .35); place(sfx, sizzle(1.0), 31.85, .15); place(sfx, pop(620), 32.45, .35)
place(sfx, scribble(.3), 34.05, .6); place(sfx, deflate(520), 35.05, .45)
# I sun swings across, the tower leans away
place(sfx, whoosh(.9, False), 35.85, .3); place(sfx, creak(2.0, 70, up=False), 36.8, .55)
place(sfx, pop(500), 38.4, .3); place(sfx, boing(200, .5), 38.8, .25); place(sfx, pop(900), 39.0, .3)
# J breathing with the seasons
for k in range(2): place(sfx, creak(1.4, 75), 40.4 + .1 + k * 2.86, .25)
place(sfx, birds(4.5), 40.6, .12); place(sfx, pop(700), 42.2, .35); place(sfx, sparkle_sfx(), 42.25, .3)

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

END = (WARP['new_end'] if WARP else 44.2)
# A-C: light, curious pizzicato in D (hook + the iron question)
playful(0, 7.75, DMAJ, .75, glock_on=False)
for (bt, m) in motif: place(music, glock(m + 4 if m % 12 == 5 else m, 1.0, .25), .9 + bt * BEAT * .5)
place(music, strings((50, 57, 62), 1.9, .3), 7.7)
# D-E: inside the metal: warm sustained pad, sparse plucks, a glock ping on the magnifier
place(music, strings((50, 57, 62, 66), 4.8, .35), 9.6)
for k in range(6): place(music, pizz([38, 45, 42][k % 3], .6, .5), 9.7 + k * BEAT * 1.5)
place(music, strings((47, 54, 59, 62), 5.9, .3), 14.25)
for k in range(8): place(music, pizz([35, 42][k % 2], .5, .45), 14.3 + k * BEAT * 1.5)
place(music, glock(86, 1.4, .4), 17.45)
# F: "tiny" pause, then lift into the 324 m reveal
place(music, pizz(57, .4, .5), 20.3)
playful(21.45, 24.5, DMAJ, .6, glock_on=False, stabs=False)
for k, m in enumerate([62, 66, 69, 74, 78, 81]): place(music, glock(m, .8, .25 + k * .02), 21.6 + k * .3)
# G1-G2: build and land on ≈ 15 cm
place(music, strings((45, 52, 57, 61), 4.8, .4), 24.5)
for k in range(8): place(music, pizz([33, 40][k % 2], .4, .55), 24.6 + k * BEAT)
for k, m in enumerate([62, 66, 69, 73, 74, 78, 81, 85]): place(music, glock(m, .7, .2 + k * .02), 27.0 + k * .14)
playful(29.35, 31.45, DMAJ, .8)
# H: deflating twist, minor colour
place(music, strings((50, 53, 57), 4.4, .35), 31.45)
playful(31.45, 35.8, DM, .5, glock_on=False)
# I: sly sneak while the tower leans
sneak(35.8, 40.3, .7)
place(music, strings((50, 56, 62), 4.6, .22), 35.8)
# J: bright payoff with glock motif, final chord
playful(40.4, END - .6, DMAJ, .9)
place(music, strings((50, 57, 62, 66), 1.6, .5), END - .7)
for m in (62, 66, 69, 74): place(music, pizz(m - 12, .9, .5), END - .6); place(music, glock(m + 12, 1.3, .25), END - .6)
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

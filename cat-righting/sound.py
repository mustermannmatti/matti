"""Sound for the low-poly cat clip: synthesised SFX + a small music-box score, timed to cat.html's timeline.
python sound.py  ->  sound.wav (5.4 s, 44.1 kHz stereo)"""
import numpy as np, soundfile as sf
from scipy import signal
SR = 44100; DUR = 5.4; N = int(DUR * SR)
rng = np.random.default_rng(7)
T = lambda n: np.arange(n) / SR
def place(buf, x, at, g=1.0):
    i = int(at * SR); j = min(len(buf), i + len(x))
    if 0 <= i < len(buf): buf[i:j] += x[:j - i] * g
def filt(x, kind, f, order=2):
    b, a = signal.butter(order, np.array(f) / (SR / 2), kind); return signal.lfilter(b, a, x)
def noise(n): return rng.standard_normal(n)
def env(n, a, r): t = T(n); d = n / SR; return np.minimum(1, t / a) * np.minimum(1, np.maximum(0, d - t) / r)
midi = lambda m: 440 * 2 ** ((m - 69) / 12)

# ---------------- SFX
def purr(dur):
    n = int(dur * SR); t = T(n)
    pulses = (0.5 + 0.5 * np.sin(2 * np.pi * 26 * t)) ** 3                    # ~26 Hz rumble
    breath = 0.55 + 0.45 * np.sin(2 * np.pi * t / 1.1 - 1.2) ** 2              # in/out
    return filt(noise(n), 'band', [60, 420]) * pulses * breath * env(n, .2, .15) * 1.4
def scrape(dur=.3):
    n = int(dur * SR); t = T(n); x = filt(noise(n), 'band', [900, 4000]) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 38 * t)))
    return x * env(n, .02, .12) * .5
def meow(dur=.45, f0=520, peak=760, end=440, bright=1.0):
    n = int(dur * SR); t = T(n); k = t / dur
    f = np.where(k < .4, f0 + (peak - f0) * (k / .4), peak + (end - peak) * ((k - .4) / .6))
    ph = 2 * np.pi * np.cumsum(f) / SR
    src = sum(np.sin(h * ph) / h for h in range(1, 14))
    vow = filt(src, 'band', [700, 1300]) * (1 - k) + filt(src, 'band', [1100, 2600]) * k * bright   # "mi-aw"
    return (vow + .3 * filt(src, 'band', [2600, 4200])) * env(n, .03, .12) * .9
def whoosh(dur, lo=300, hi=2500, up=True):
    n = int(dur * SR); t = T(n); x = noise(n); k = t / dur if up else 1 - t / dur
    y = filt(x, 'band', [lo, hi * .5]) * (1 - k) + filt(x, 'band', [hi * .5, hi * 2]) * k
    return y * np.sin(np.pi * t / dur) ** 1.6
def slowmo(dur=.8):   # deep pitch-dropping swell for the slow-motion moment
    n = int(dur * SR); t = T(n); f = 220 * np.exp(-t * 2.2)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * .6 + filt(noise(n), 'low', 500) * .5) * np.sin(np.pi * t / dur) * .8
def wind(dur):
    n = int(dur * SR); t = T(n); return filt(noise(n), 'band', [250, 1400]) * (0.6 + .4 * np.sin(2 * np.pi * t / 1.3) ** 2) * env(n, .3, .3) * .35
def thump(f0=75, g=1.0):
    n = int(.25 * SR); t = T(n); f = f0 * (1 + np.exp(-t * 40))
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 18) + filt(noise(n), 'low', 700) * np.exp(-t * 50) * .5) * g
def puff(dur=.6):
    n = int(dur * SR); t = T(n); return filt(noise(n), 'band', [400, 3000]) * np.exp(-t * 7) * np.minimum(1, t / .01) * .35
def tick():
    n = int(.03 * SR); t = T(n); return filt(noise(n), 'high', 3000) * np.exp(-t * 220)
def sparkle(f=2637):
    out = np.zeros(int(.6 * SR))
    for i, ff in enumerate([f, f * 1.26, f * 1.5]):
        n = int(.4 * SR); t = T(n); place(out, np.sin(2 * np.pi * ff * t) * np.exp(-t * 9) * .3, i * .05)
    return out

sfx = np.zeros(N)
place(sfx, filt(noise(N), 'low', 300) * .03, 0)                       # quiet room tone
place(sfx, purr(.95), 0, .55)                                          # asleep on the shelf
place(sfx, scrape(.32), .84, .6); place(sfx, meow(.32, 620, 900, 820, .6), .9, .5)     # slips: a surprised "mrrp?"
place(sfx, whoosh(.35, up=False), 1.05, .5); place(sfx, slowmo(.9), 1.12, .55)          # off the edge, into slow motion
place(sfx, wind(2.4), 1.15, .7)
place(sfx, whoosh(.45, 400, 3000), 1.2, .35)                          # head turns
place(sfx, whoosh(.8, 300, 2600), 1.45, .55)                          # front half twists
place(sfx, whoosh(.8, 250, 2200), 2.05, .55)                          # back half follows
for k, tt in enumerate([2.45, 2.95]): place(sfx, tick(), tt, .4)      # legs reach
place(sfx, whoosh(.5, 300, 2000, up=False), 3.05, .3)
place(sfx, thump(80, 1.0), 3.5); place(sfx, thump(95, .7), 3.56); place(sfx, puff(.7), 3.5, .8)   # lands on the rug
place(sfx, meow(.55, 480, 640, 420), 3.98, .6)                       # unbothered "mrow"
place(sfx, sparkle(), 4.78, .5)                                       # blink
place(sfx, purr(.6), 4.75, .35)

# ---------------- music: music box lullaby -> held breath -> resolve
def mbox(m, dur=1.4, g=1.0):
    n = int(dur * SR); t = T(n); f = midi(m)
    x = np.sin(2 * np.pi * f * t) + .4 * np.sin(2 * np.pi * f * 3.01 * t) * np.exp(-t * 8) + .2 * np.sin(2 * np.pi * f * 5.2 * t) * np.exp(-t * 16)
    return x * np.exp(-t * 3.2) * np.minimum(1, t / .002) * .3 * g
def pad(ms, dur, g=1.0):
    n = int(dur * SR); t = T(n); x = np.zeros(n)
    for m in ms:
        for d in (-.003, .0, .004): x += np.sin(2 * np.pi * midi(m) * (1 + d) * t) + .3 * np.sin(4 * np.pi * midi(m) * (1 + d) * t)
    return filt(x / (3 * len(ms)), 'low', 1800) * env(n, .35, .45) * g
mus = np.zeros(N)
BEAT = .3
for i, m in enumerate([76, 79, 84, 79]): place(mus, mbox(m, 1.0, .9), .05 + i * BEAT * .9)    # lullaby (C major)
place(mus, pad((60, 64, 67), 1.1, .25), 0)
# tape-stop on the slip: the last note bends down
n = int(.4 * SR); t = T(n); f = midi(74) * np.exp(-t * 3); place(mus, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 6) * .25, .92)
# suspended fall: Fsus pad, rising notes on each twist
place(mus, pad((53, 60, 65, 67), 2.45, .3), 1.12)
for i, m in enumerate([72, 74, 77, 79]): place(mus, mbox(m, 1.2, .8), 1.25 + i * .14)
for i, m in enumerate([79, 81, 84, 86]): place(mus, mbox(m, 1.2, .8), 2.05 + i * .14)
place(mus, mbox(89, 1.4, .6), 2.95)
# landing resolves to C, then the lullaby tag
place(mus, pad((48, 55, 60, 64, 67), 1.9, .45), 3.5)
for m in (72, 76, 79, 84): place(mus, mbox(m, 1.6, .7), 3.5)
for i, m in enumerate([79, 76, 72]): place(mus, mbox(m, 1.2, .7), 4.1 + i * .3)
place(mus, mbox(84, 1.4, .5), 5.0)

mix = sfx * .9 + mus * .8
fade = np.ones(N); fl = int(.35 * SR); fade[-fl:] = np.linspace(1, 0, fl); mix *= fade
mix = mix / np.max(np.abs(mix)) * .89
L = mix + np.concatenate([np.zeros(30), mus[:-30]]) * .08; R = mix - np.concatenate([np.zeros(30), mus[:-30]]) * .08   # a touch of width
out = np.stack([L, R], 1); out /= np.max(np.abs(out)) / .89
sf.write('sound.wav', out, SR)
print('ok', out.shape)

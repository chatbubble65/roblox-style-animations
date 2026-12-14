"""Original soundtrack + sound effects for the 4 s sample short (no copyrighted music).

Run:
  .venv/bin/python -I scripts/make_audio.py public/media/short.wav                       (4 s sample)
  .venv/bin/python -I scripts/make_audio.py out.wav --story src/stories/moonwalk-story.json  (narrated story)
Timing matches src/short/choreo.js and src/short/stories/*.js (120 bpm, events at the FX times).
The story mix leaves room for the voiceover; Remotion ducks it further while the voice speaks.
"""
import sys
import wave

import numpy as np

import json

SR = 44100
STORY_PATH = sys.argv[sys.argv.index("--story") + 1] if "--story" in sys.argv else None
STORY = json.load(open(STORY_PATH)) if STORY_PATH else None
DUR = STORY["duration"] if STORY else 4.0
N = int(SR * DUR)
rng = np.random.default_rng(7)
L = np.zeros(N)
R = np.zeros(N)


def onepole(x, cutoff, high=False):
    a = np.exp(-2 * np.pi * cutoff / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        acc = (1 - a) * v + a * acc
        y[i] = acc
    return x - y if high else y


def add(sig, at, gain=1.0, pan=0.0):
    i = int(at * SR)
    if i >= N:
        return
    sig = sig[: N - i]
    L[i:i + len(sig)] += sig * gain * (1 - max(pan, 0))
    R[i:i + len(sig)] += sig * gain * (1 + min(pan, 0))


def env(n, attack=0.002, decay=0.2):
    t = np.arange(n) / SR
    return np.minimum(1, t / attack) * np.exp(-t / decay)


def kick():
    n = int(0.35 * SR)
    t = np.arange(n) / SR
    f = 45 + 110 * np.exp(-t / 0.03)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.001, 0.12)


def snare():
    n = int(0.25 * SR)
    t = np.arange(n) / SR
    noise = onepole(rng.standard_normal(n), 1200, high=True) * env(n, 0.001, 0.07)
    tone = np.sin(2 * np.pi * 190 * t) * env(n, 0.001, 0.05)
    return noise * 0.7 + tone * 0.5


def hat(open_=False):
    n = int((0.18 if open_ else 0.05) * SR)
    return onepole(rng.standard_normal(n), 7000, high=True) * env(n, 0.0005, 0.06 if open_ else 0.015)


def bass(freq, length):
    n = int(length * SR)
    t = np.arange(n) / SR
    saw = 2 * ((t * freq) % 1) - 1
    sq = np.sign(np.sin(2 * np.pi * freq * t))
    return onepole(saw * 0.7 + sq * 0.3, 500) * env(n, 0.004, length * 0.8)


def stab(freqs, length=0.18):
    n = int(length * SR)
    t = np.arange(n) / SR
    s = sum(2 * ((t * f) % 1) - 1 for f in freqs) / len(freqs)
    return onepole(s, 2200) * env(n, 0.003, 0.08)


def noise_sweep(length, f0, f1, rising=True):
    n = int(length * SR)
    x = rng.standard_normal(n)
    out = np.empty(n)
    acc_l = 0.0
    for i in range(n):  # sweeping one-pole lowpass, then a crude high-pass
        f = f0 + (f1 - f0) * (i / n)
        a = np.exp(-2 * np.pi * f / SR)
        acc_l = (1 - a) * x[i] + a * acc_l
        out[i] = acc_l
    shape = np.sin(np.pi * np.arange(n) / n) ** (1.5 if rising else 1)
    return onepole(out, 300, high=True) * shape


def chime(base=1568.0):
    n = int(0.9 * SR)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for k, mult in enumerate((1, 1.26, 1.5, 2, 2.52)):
        d = int(k * 0.035 * SR)
        tt = t[: n - d]
        out[d:] += np.sin(2 * np.pi * base * mult * tt) * np.exp(-tt / 0.35) * 0.3
    return out


def boom():
    n = int(0.6 * SR)
    t = np.arange(n) / SR
    f = 38 + 60 * np.exp(-t / 0.05)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.001, 0.25)
    return s + onepole(rng.standard_normal(n), 400) * env(n, 0.001, 0.08) * 0.6


def cheer(length):
    n = int(length * SR)
    x = onepole(onepole(rng.standard_normal(n), 3000), 500, high=True)
    mod = 1 + 0.25 * np.sin(2 * np.pi * 5.3 * np.arange(n) / SR) * rng.uniform(0.5, 1)
    shape = np.minimum(1, np.arange(n) / (0.12 * SR))
    return x * mod * shape




def crickets(length):
    n = int(length * SR)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for k in range(int(length * 1.6)):
        at = k / 1.6 + rng.uniform(0, 0.15)
        for c in range(3):  # a chirp is 3 fast pulses
            i0 = int((at + c * 0.045) * SR)
            m = int(0.03 * SR)
            if i0 + m >= n:
                break
            tt = t[:m]
            out[i0:i0 + m] += np.sin(2 * np.pi * 4300 * tt) * np.sin(np.pi * tt / 0.03)
    return out


def shimmer(length):
    n = int(length * SR)
    out = np.zeros(n)
    for k in range(int(length * 22)):
        at = int(rng.uniform(0, length - 0.2) * SR)
        f = 2400 - 1400 * (at / n) + rng.uniform(-200, 200)  # falls in pitch as the glove falls
        m = int(0.18 * SR)
        tt = np.arange(m) / SR
        out[at:at + m] += np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.05) * 0.25
    return out


def groove(t0, t1, gain=1.0, chord=(369.99, 440.0, 554.37), bass_gain=0.55, drums=1.0):
    """Drums, bass and stabs at 120 bpm from t0 to t1 (bars aligned to t0)."""
    beat = 0.5
    nb = int((t1 - t0) / beat)
    for b in range(nb):
        tb = t0 + b * beat
        add(kick(), tb, 0.9 * gain * drums)
        if b % 2 == 1:
            add(snare(), tb, 0.55 * gain * drums)
        for h in range(2):
            add(hat(open_=(h == 1 and b % 2 == 1)), tb + h * beat / 2, 0.25 * gain, pan=0.3)
        if b % 2 == 1 and chord:
            add(stab(list(chord)), tb + beat / 2, 0.2 * gain, pan=-0.2)
    for bar in range(int((t1 - t0) / 2.0) + 1):
        for name, step in pattern:
            at = t0 + bar * 2.0 + step * beat / 4
            if at < t1:
                add(bass(NOTE[name], 0.12), at, bass_gain * gain)


def word_time(line, word):
    text = line["text"].replace("*", "")
    at = max(0, text.lower().find(word.lower()))
    return line["start"] + (line["end"] - line["start"]) * at / len(text)


NOTE = {"F#1": 46.25, "A1": 55.0, "B1": 61.74, "C#2": 69.3, "E2": 82.41, "F#2": 92.5}
pattern = [("F#1", 0), ("F#2", 3), ("F#1", 4), ("A1", 6), ("B1", 7), ("F#1", 8), ("E2", 11), ("C#2", 12), ("B1", 14)]

def bell(freq, decay=0.9):
    n = int(decay * 3 * SR)
    t = np.arange(n) / SR
    return (np.sin(2 * np.pi * freq * t) + 0.3 * np.sin(2 * np.pi * freq * 2.01 * t)) * env(n, 0.004, decay)


def mix(*parts):
    n = max(len(x) for x in parts)
    out = np.zeros(n)
    for x in parts:
        out[: len(x)] += x
    return out


def pad(freqs, length, attack=1.0, release=1.5):
    n = int(length * SR)
    t = np.arange(n) / SR
    s = sum(np.sin(2 * np.pi * f * t + 0.3 * np.sin(2 * np.pi * 0.3 * t)) for f in freqs) / len(freqs)
    shape = np.minimum(1, t / attack) * np.minimum(1, (length - t) / release)
    return s * np.clip(shape, 0, 1)


def shutter():
    n = int(0.09 * SR)
    a = onepole(rng.standard_normal(n), 2500, high=True) * env(n, 0.0005, 0.008)
    b = np.zeros(n)
    i = int(0.035 * SR)
    b[i:] = onepole(rng.standard_normal(n - i), 1800, high=True) * env(n - i, 0.0005, 0.012) * 0.7
    return a + b


def on_grid(t, beat=0.5):
    """Round up to the next beat, so the music lines up with the dancers (they move on t multiples of 0.5 s)."""
    return np.ceil(t / beat - 1e-6) * beat


CUES = json.load(open(sys.argv[sys.argv.index("--cues") + 1])) if "--cues" in sys.argv else None

def lp_fft(x, fc, high=False):
    """One-pole-like filter in the frequency domain (fast for long noise beds)."""
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    H = 1 / (1 + 1j * f / fc)
    return np.fft.irfft(X * ((1 - H) if high else H), len(x))


def organ(freqs, length, attack=0.05, release=0.3):
    n = int(length * SR)
    t = np.arange(n) / SR
    s = sum(np.sin(2 * np.pi * f * t) + 0.5 * np.sin(4 * np.pi * f * t) + 0.25 * np.sin(6 * np.pi * f * t) for f in freqs) / len(freqs)
    s *= 1 + 0.15 * np.sin(2 * np.pi * 6 * t)
    return s * np.clip(np.minimum(t / attack, (length - t) / release), 0, 1)


def pluck(freq, decay=0.35):
    n = int(decay * 3 * SR)
    t = np.arange(n) / SR
    return (np.sin(2 * np.pi * freq * t) + 0.4 * np.sin(4 * np.pi * freq * t) + 0.15 * np.sin(6 * np.pi * freq * t)) * env(n, 0.002, decay)


C_MAJ = (261.63, 329.63, 392.0)
F_MAJ = (349.23, 440.0, 523.25)
G_MAJ = (392.0, 493.88, 587.33)
A_MIN = (220.0, 261.63, 329.63)
PROG_MAJ = [C_MAJ, G_MAJ, A_MIN, F_MAJ]
PROG_MIN = [A_MIN, F_MAJ, C_MAJ, G_MAJ]
BASS_ROOT = {C_MAJ: 65.41, G_MAJ: 49.0, A_MIN: 55.0, F_MAJ: 43.65}
MEL_MAJ = [1046.5, 1318.5, 1568.0, 1318.5, 1174.7, 1318.5, 1046.5, 784.0]
MEL_MIN = [880.0, 1046.5, 1318.5, 1046.5, 987.8, 880.0, 659.3, 783.99]


def bio_segment(t0, t1, mood):
    """Render one stretch of music in a mood (bars of 2 s at 120 bpm, aligned to t0)."""
    length = t1 - t0
    if length <= 0.05 or mood == "silent":
        return
    seg = np.zeros(int(length * SR) + SR * 3)
    segR = np.zeros_like(seg)

    def put(sig, at, gain=1.0, pan=0.0):
        i = int(at * SR)
        if i >= len(seg) or at < 0:
            return
        sig = sig[: len(seg) - i]
        seg[i:i + len(sig)] += sig * gain * (1 - max(pan, 0))
        segR[i:i + len(sig)] += sig * gain * (1 + min(pan, 0))

    bars = int(np.ceil(length / 2.0))
    minor = mood in ("sad", "tense", "fight")
    prog = PROG_MIN if minor else PROG_MAJ
    mel = MEL_MIN if minor else MEL_MAJ
    for b in range(bars):
        ch = prog[b % 4]
        tb = b * 2.0
        if mood in ("sad", "hope", "warm", "epic", "happy", "soul", "triumph"):
            put(pad(ch if mood != "soul" else (ch[0] / 2, ch[1] / 2, ch[2] / 2), 2.4, 0.5, 0.6), tb, {"sad": 0.3, "hope": 0.22, "warm": 0.26, "epic": 0.25, "happy": 0.14, "soul": 0.12, "triumph": 0.25}[mood])
        if mood == "sad":
            for k in range(2):
                put(bell(mel[(b * 2 + k) % 8] / 2, 1.2), tb + k * 1.0 + 0.1, 0.05, pan=0.3 * (k - 0.5))
            put(pad((55.0, 82.41), 2.4, 0.5, 0.6), tb, 0.18)
        if mood in ("hope", "warm"):
            step = 0.5 if mood == "hope" else 1.0
            for k in range(int(2 / step)):
                put(bell(mel[(b * 4 + k) % 8], 0.5), tb + k * step + 0.05, 0.05, pan=0.25 * ((k % 3) - 1))
        if mood in ("happy", "epic", "action", "soul", "fight", "triumph"):
            drums = {"happy": 0.55, "epic": 1.0, "action": 0.95, "soul": 0.7, "fight": 1.0, "triumph": 1.0}[mood]
            for k in range(4):
                at = tb + k * 0.5
                put(kick(), at, 0.8 * drums)
                if k % 2 == 1:
                    put(snare(), at, 0.5 * drums)
                put(hat(), at, 0.18 * drums, pan=0.3)
                put(hat(open_=(k % 2 == 1)), at + 0.25, 0.2 * drums, pan=0.3)
                root = BASS_ROOT[ch]
                put(bass(root, 0.2), at, 0.5)
                if mood in ("action", "fight"):
                    put(bass(root, 0.12), at + 0.25, 0.35)
                    put(bass(root * 2, 0.1), at + 0.375, 0.25)
            if mood in ("happy", "epic", "triumph"):
                for k in (1, 3):
                    put(stab(list(ch)), tb + k * 0.5 + 0.25, 0.16, pan=-0.2)
            if mood == "soul":
                put(organ(ch, 1.9), tb, 0.12, pan=-0.15)
                for k in (1, 3):
                    put(pluck(ch[2] * 2, 0.25), tb + k * 0.5 + 0.25, 0.06, pan=0.3)
            if mood == "action":
                put(stab([ch[0] * 2, ch[2] * 2]), tb + 1.75, 0.18)
            if mood == "triumph":
                put(organ((ch[0], ch[1] * 2), 1.0, 0.02, 0.4), tb, 0.08)
        if mood in ("tense", "fight"):
            put(pad((55.0, 58.27), 2.4, 0.3, 0.5), tb, 0.22)
            for k in range(4 if mood == "tense" else 0):
                put(kick() * 0.7, tb + k * 0.5, 0.5)
            n = int(2.0 * SR)
            trem = lp_fft(rng.standard_normal(n), 4000, high=False) * (0.5 + 0.5 * np.sin(2 * np.pi * 12 * np.arange(n) / SR))
            put(lp_fft(trem, 1500, high=True), tb, 0.05 if mood == "tense" else 0.03)
        if mood == "ragtime":
            root = BASS_ROOT[ch] * 2
            for k in range(4):
                at = tb + k * 0.5
                put(pluck(root if k % 2 == 0 else root * 1.5, 0.25), at, 0.22)
                put(sum(pluck(f, 0.18) for f in ch) / 3, at + 0.25, 0.14)
            for k in range(8):
                if (b * 8 + k) % 3 != 2:
                    put(pluck(mel[(b * 8 + k) % 8], 0.18), tb + k * 0.25 + (0.04 if k % 2 else 0), 0.07, pan=0.2)
        if mood == "epic":
            n = int(2.0 * SR)
            put(lp_fft(rng.standard_normal(n), 600) * 0.0 + organ((ch[0] / 2, ch[0]), 2.0, 0.1, 0.4), tb, 0.08)
    # crossfade edges
    fi = int(0.25 * SR)
    m = int(length * SR) + int(0.4 * SR)
    shape = np.ones(len(seg))
    shape[:fi] = np.linspace(0, 1, fi)
    shape[m - int(0.4 * SR):m] = np.linspace(1, 0, int(0.4 * SR))
    shape[m:] = 0
    i0 = int(t0 * SR)
    k = min(len(seg), N - i0)
    if k > 0:
        L[i0:i0 + k] += (seg * shape)[:k]
        R[i0:i0 + k] += (segR * shape)[:k]


def bio_sfx(t, name, gain):
    if name == "whoosh":
        add(noise_sweep(0.3, 600, 4000, rising=False), max(0, t - 0.05), gain)
    elif name == "chime":
        add(chime(2093.0), t, gain)
    elif name == "cheer":
        add(cheer(2.5) * np.linspace(1, 0, int(2.5 * SR)), t, gain)
    elif name == "boom":
        add(boom(), t, gain)
    elif name == "punch":
        add(boom()[: int(0.25 * SR)] * 0.8 + onepole(rng.standard_normal(int(0.25 * SR)), 2500) * env(int(0.25 * SR), 0.001, 0.03), t, gain)
    elif name == "thunder":
        n = int(2.5 * SR)
        add(lp_fft(rng.standard_normal(n), 120) * env(n, 0.02, 0.9) * 3, t, gain)
    elif name == "shutter":
        add(shutter(), t, gain, pan=rng.uniform(-0.6, 0.6))
    elif name == "rain":
        n = int(5.0 * SR)
        add(lp_fft(rng.standard_normal(n), 3000) * np.minimum(1, np.arange(n) / (0.5 * SR)) * np.minimum(1, (n - np.arange(n)) / (0.5 * SR)) * 0.6, t, gain)
    elif name == "crash":
        n = int(1.2 * SR)
        add(lp_fft(rng.standard_normal(n), 5000) * env(n, 0.001, 0.3) + boom()[:n] if False else lp_fft(rng.standard_normal(n), 5000) * env(n, 0.001, 0.3), t, gain)
        add(boom(), t, gain)
    elif name == "bell":  # boxing ring bell
        for k in range(3):
            add(mix(bell(1250.0, 0.5), bell(1870.0, 0.4) * 0.5), t + k * 0.22, gain * 0.6)
    elif name == "splash":
        n = int(1.0 * SR)
        add(lp_fft(rng.standard_normal(n), 2500) * env(n, 0.005, 0.25), t, gain)
    elif name == "ding":
        add(bell(1760.0, 0.6), t, gain)
    elif name == "sad":
        add(bell(440.0, 1.5) + bell(523.25, 1.5) * 0.6, t, gain)
    elif name == "cash":
        add(mix(bell(2637.0, 0.3), bell(3136.0, 0.25)), t, gain)
        add(shutter(), t - 0.05, gain * 0.6)
    elif name == "crowd":
        add(cheer(3.0) * np.linspace(0.3, 1, int(3.0 * SR)) * np.linspace(1, 0.2, int(3.0 * SR)), t, gain)
    elif name == "gavel":
        add(boom()[: int(0.2 * SR)] + onepole(rng.standard_normal(int(0.2 * SR)), 3000) * env(int(0.2 * SR), 0.001, 0.02), t, gain)
    elif name == "engine":
        n = int(3.0 * SR)
        tt = np.arange(n) / SR
        add(lp_fft(np.sign(np.sin(2 * np.pi * 38 * tt)) * 0.5 + rng.standard_normal(n) * 0.2, 300) * np.minimum(1, tt / 0.3) * np.minimum(1, (3.0 - tt) / 0.5), t, gain)
    elif name == "heart":
        add(kick(), t, gain)
        add(kick() * 0.6, t + 0.25, gain)
    elif name == "riser":
        add(noise_sweep(0.8, 400, 7000), t - 0.8, gain)
    elif name == "laugh":
        add(cheer(1.8) * (0.6 + 0.4 * np.sin(2 * np.pi * 7 * np.arange(int(1.8 * SR)) / SR)), t, gain)
    elif name == "boo":
        n = int(2.0 * SR)
        tt = np.arange(n) / SR
        v = sum(np.sin(2 * np.pi * (f + 15 * np.sin(2 * np.pi * 0.8 * tt)) * tt) for f in (110, 140, 165, 190)) / 4
        add(lp_fft(v + rng.standard_normal(n) * 0.2, 800) * np.minimum(1, tt / 0.3) * np.minimum(1, (2 - tt) / 0.6), t, gain)
    elif name == "slam":
        add(boom(), t, gain)
        add(shutter(), t, gain * 0.8)
    else:
        raise SystemExit(f"unknown sfx {name}")



if STORY and STORY["id"] == "mj-life":
    # The life story. All moments come from the 3D choreography (scripts/story-cues.mjs).
    T = CUES["times"]
    Ls = STORY["lines"]
    WARM = (440.0, 554.37, 659.25)   # A major: the Motown years
    melody = [880, 1108.7, 1318.5, 1108.7, 987.8, 1108.7, 880, 659.3]
    # 1958: a little music box under one spotlight
    add(onepole(rng.standard_normal(int(T["brothersIn"] * SR)), 300) * 0.25, 0, 0.1)
    for k in range(int(T["brothersIn"] / 0.5)):
        add(bell(melody[k % len(melody)], 0.5), 0.3 + k * 0.5, 0.07, pan=0.2 * ((k % 3) - 1))
    # 1964-69: the brothers pop in, the soul groove starts and grows
    for k in range(4):
        add(chime(1318.5 + 220 * k) * 0.5, T["brothersIn"] + 0.12 * k, 0.25)
    g0 = on_grid(T["grooveOn"])
    groove(g0, on_grid(Ls[2]["start"]), 0.45, chord=WARM, drums=0.6)
    groove(on_grid(Ls[2]["start"]), T["brothersOut"] + 0.3, 0.7, chord=WARM)
    add(cheer(T["brothersOut"] - Ls[2]["start"]), Ls[2]["start"], 0.12)
    add(noise_sweep(0.4, 1500, 5000, rising=False), T["groupSpin"], 0.3)
    add(boom() * 0.6, T["groupSpin"] + 0.45, 0.5)
    # 1982: solo, Thriller
    for k in range(4):
        add(chime(2093.0 - 200 * k) * 0.4, T["brothersOut"] + 0.12 * k, 0.2)
    add(noise_sweep(0.7, 400, 7000), T["swap"] - 0.6, 0.35)
    add(chime(), T["swap"] - 0.02, 0.6)
    add(boom(), T["swap"] + 0.26, 0.85)
    groove(on_grid(T["swap"] + 0.26), T["fameStart"] + 0.1, 0.9)
    # 1983 moonwalk + King of Pop: the crowd builds and loses it
    add(cheer(T["spin"] - T["swap"]) * np.linspace(0.2, 0.7, int((T["spin"] - T["swap"]) * SR)), T["swap"] + 0.3, 0.25)
    add(noise_sweep(0.4, 1500, 5000, rising=False), T["spin"], 0.3)
    add(boom() * 0.6, T["toe"], 0.6)
    add(cheer(T["fameStart"] - T["spin"] + 0.4), T["spin"], 0.32)
    add(boom(), T["legend"] + 0.25, 0.7)
    # 2005: the music cuts out; low drone, murmuring, a shutter click for every flash
    hard = T["notGuilty"] - T["fameStart"]
    add(pad((55.0, 82.41, 87.31), hard + 0.6, 0.6, 0.8), T["fameStart"], 0.35)
    add(onepole(onepole(rng.standard_normal(int(hard * SR)), 900), 150, high=True), T["fameStart"], 0.18)
    for ft, slot in CUES["flashes"]:
        add(shutter(), ft, 0.22, pan=(slot % 7 - 3) / 4)
    # not guilty: relief
    add(pad((220.0, 277.18, 329.63, 440.0), 2.6, 0.5, 1.4), T["notGuilty"], 0.22)
    # 2009: rehearsal in an empty arena, just a kick and hats
    groove(on_grid(T["rehearse"]), T["lightsOut"] + 0.2, 0.4, chord=None, bass_gain=0.3)
    # the end of his life: silence, a soft low tone, one bell in the light
    add(pad((110.0, 164.81), T["camDown"] + 1.5 - T["lightsOut"], 1.2, 1.8), T["lightsOut"], 0.16)
    add(bell(1760.0, 1.6), T["hide"], 0.1)
    # legacy: warm pad, the music box returns, then the kid's groove
    add(pad((220.0, 277.18, 329.63, 493.88), DUR - T["kidIn"], 2.0, 1.2), T["kidIn"], 0.2)
    for k in range(int((T["kidMw"] - T["kidIn"]) / 0.5)):
        add(bell(melody[k % len(melody)], 0.5), T["kidIn"] + 0.3 + k * 0.5, 0.06)
    add(chime(2093.0) * 0.7, T["kidPick"], 0.45)
    groove(on_grid(T["kidMw"]), DUR - 0.2, 0.6, chord=WARM)
    add(cheer(DUR - T["kidMw"]) * np.linspace(0.1, 0.5, int((DUR - T["kidMw"]) * SR)), T["kidMw"], 0.25)
    add(boom() * 0.4, T["confetti"], 0.4)
    add(chime(2349.0), T["confetti"] + 0.1, 0.35)
    if "ask" in T:
        add(chime(1760.0) * 0.6, T["ask"] + 0.15, 0.3)                   # the question
elif STORY and CUES and CUES.get("audio"):
    # Biography shorts (src/short/bio): music follows each shot's mood, effects land on the shot cues.
    A = CUES["audio"]
    for t0, t1, mood in A["music"]:
        bio_segment(t0, t1, mood)
    for t, name, gain in A["sfx"]:
        bio_sfx(t, name, gain)
elif STORY:
    # Same moments as src/short/stories/moonwalk-story.js (keep these formulas in step).
    Ls = STORY["lines"]
    swap = word_time(Ls[2], "everything")
    catch = Ls[1]["end"] + 0.1
    mw0, mw1 = Ls[3]["start"] + 0.3, Ls[3]["end"] + 0.25
    spin, toe, fin = Ls[4]["start"] + 0.1, Ls[4]["start"] + 0.6, Ls[5]["start"]
    add(crickets(swap - 0.4), 0.0, 0.05, pan=0.4)                   # nobody's clapping
    add(onepole(rng.standard_normal(int((swap) * SR)), 300) * 0.25, 0, 0.12)  # room tone
    add(shimmer(catch - Ls[1]["start"]), Ls[1]["start"] + 0.15, 0.5, pan=-0.1)  # glove falling
    add(noise_sweep(catch - Ls[1]["start"], 4000, 600, rising=False), Ls[1]["start"] + 0.15, 0.18)
    add(chime(2093.0) * 0.7, catch, 0.5)                              # caught
    add(noise_sweep(0.7, 400, 7000), swap - 0.6, 0.35)               # riser into the change
    add(chime(), swap - 0.02, 0.6)
    add(boom(), swap + 0.26, 0.85)                                    # landing
    groove(swap + 0.26, DUR - 0.2, 0.85)                              # the beat drops on "everything changes"
    add(cheer(mw1 - swap) * np.linspace(0.15, 0.6, int((mw1 - swap) * SR)), swap + 0.3, 0.25)
    add(noise_sweep(0.4, 1500, 5000, rising=False), spin, 0.3)        # spin whoosh
    add(boom() * 0.6, toe, 0.6)
    add(cheer(DUR - mw1), mw1, 0.32)                                  # the server loses it
    add(boom(), fin + 0.3, 0.7)
    add(chime(2349.0), fin + 0.45, 0.45)                              # glint
else:
    BEAT = 0.5
    # --- groove
    for b in range(8):
        tb = b * BEAT
        if tb >= 0.5:  # the drop: drums come in after the intro beat
            add(kick(), tb, 0.9)
        if b % 2 == 1:
            add(snare(), tb, 0.55)
        for h in range(2):
            add(hat(open_=(h == 1 and b % 2 == 1)), tb + h * BEAT / 2, 0.25, pan=0.3)
    # Funky syncopated bass line (F# minor), 16th grid.
    for bar in range(2):
        for name, step in pattern:
            add(bass(NOTE[name], 0.12), bar * 2.0 + step * BEAT / 4, 0.55)
    # Chord stabs on the off-beats once the outfit lands.
    for tb in (1.25, 1.75, 2.25, 2.75, 3.25):
        add(stab([369.99, 440.0, 554.37]), tb, 0.22, pan=-0.2)
    # --- sound effects synced to choreo.js
    add(noise_sweep(0.45, 400, 6000), 0.2, 0.35)            # riser into the transformation
    add(noise_sweep(0.4, 1500, 5000, rising=False), 0.42, 0.3)  # spin whoosh
    add(chime(), 0.6, 0.55)                                  # sparkle burst
    add(boom(), 0.84, 0.8)                                   # landing impact
    add(noise_sweep(0.4, 1500, 5000, rising=False), 2.95, 0.3)  # second spin whoosh
    add(boom() * 0.5, 3.46, 0.6)                             # toe-stand hit
    add(cheer(0.6), 3.4, 0.18, pan=0.0)                      # crowd
    add(chime(2093.0) * 0.6, 3.6, 0.5)                       # glint ding


# --- master: gentle saturation, normalise, short fades
mix = np.stack([L, R], axis=1)
mix = np.tanh(mix * 1.3)
mix /= np.max(np.abs(mix)) / 0.89
fade = int(((1.2 if STORY["id"] == "mj-life" or (CUES and CUES.get("audio")) else 0.6) if STORY else 0.04) * SR)
mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
mix[:int(0.003 * SR)] *= np.linspace(0, 1, int(0.003 * SR))[:, None]

out = sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith("--") else "public/media/short.wav"
with wave.open(out, "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((mix * 32767).astype("<i2").tobytes())
print("wrote", out)

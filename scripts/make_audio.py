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
fade = int(((1.2 if STORY["id"] == "mj-life" else 0.6) if STORY else 0.04) * SR)
mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
mix[:int(0.003 * SR)] *= np.linspace(0, 1, int(0.003 * SR))[:, None]

out = sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith("--") else "public/media/short.wav"
with wave.open(out, "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((mix * 32767).astype("<i2").tobytes())
print("wrote", out)

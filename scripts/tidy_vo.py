"""Tidy voice files from a TTS service before syncing: trim silence at both ends and shorten long pauses.

  .venv/bin/python -I scripts/tidy_vo.py public/media/vo/<id> [max_pause_s=0.38] [tempo=1.0]

Originals are kept in <dir>/raw/ (first run moves them there); outputs are written as <n>.wav.
tempo > 1 speeds speech up without changing pitch (ffmpeg atempo), for fitting a length target.
"""
import os
import subprocess
import sys
import wave

import numpy as np

d = sys.argv[1]
MAX_PAUSE = float(sys.argv[2]) if len(sys.argv) > 2 else 0.38
TEMPO = float(sys.argv[3]) if len(sys.argv) > 3 else 1.0
raw = os.path.join(d, "raw")
os.makedirs(raw, exist_ok=True)
for f in sorted(os.listdir(d)):
    if f.endswith(".wav") and not os.path.exists(os.path.join(raw, f)):
        os.rename(os.path.join(d, f), os.path.join(raw, f))

for f in sorted(os.listdir(raw), key=lambda s: int(s.split(".")[0])):
    w = wave.open(os.path.join(raw, f))
    sr, ch = w.getframerate(), w.getnchannels()
    x = np.frombuffer(w.readframes(w.getnframes()), "<i2").reshape(-1, ch).astype(np.float32) / 32768
    mono = np.abs(x).max(axis=1)
    win = int(0.02 * sr)
    env = np.convolve(mono, np.ones(win) / win, mode="same")
    # relative to this file's peak, so a softly-delivered line isn't mistaken for silence
    loud = env > env.max() * 10 ** (-34 / 20)
    idx = np.flatnonzero(loud)
    a, b = max(0, idx[0] - int(0.04 * sr)), min(len(x), idx[-1] + int(0.12 * sr))
    keep = np.zeros(len(x), bool)
    keep[a:b] = True
    # shorten pauses (runs of quiet) longer than MAX_PAUSE inside [a, b)
    i = a
    while i < b:
        if not loud[i]:
            j = i
            while j < b and not loud[j]:
                j += 1
            if (j - i) / sr > MAX_PAUSE:
                cut0 = i + int(MAX_PAUSE * sr / 2)
                cut1 = j - int(MAX_PAUSE * sr / 2)
                keep[cut0:cut1] = False
            i = j
        else:
            i += 1
    y = x[keep]
    tmp = os.path.join(d, "_tmp.wav")
    with wave.open(tmp, "wb") as o:
        o.setnchannels(ch); o.setsampwidth(2); o.setframerate(sr)
        o.writeframes((np.clip(y, -1, 1) * 32767).astype("<i2").tobytes())
    out = os.path.join(d, f)
    af = f"atempo={TEMPO}," if TEMPO != 1.0 else ""
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-af", af + "loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", str(sr), out], check=True)
    os.remove(tmp)
    print(f, f"{len(x) / sr:.2f}s -> {len(y) / sr / TEMPO:.2f}s")

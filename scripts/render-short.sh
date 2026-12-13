#!/usr/bin/env bash
# Render the sample short to public/media/short.mp4 (1080x1920, 30 fps, with audio).
set -euo pipefail
cd "$(dirname "$0")/.."
npx vite build >/dev/null
.venv/bin/python -I scripts/make_audio.py public/media/short.wav
rm -rf shots/frames
NODE_PATH="$(npm root -g)" node scripts/frames.mjs shots/frames 30 2
ffmpeg -loglevel error -y -framerate 30 -i shots/frames/%04d.png -i public/media/short.wav \
  -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest \
  -movflags +faststart shots/short.tmp.mp4
mv shots/short.tmp.mp4 public/media/short.mp4   # never leave a half-written video in place
npx vite build >/dev/null   # copy the new video into dist/
echo "done: public/media/short.mp4"

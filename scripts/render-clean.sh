#!/usr/bin/env bash
# Render the 3D short WITHOUT captions -> public/media/moonwalk-clean.mp4 (Remotion adds the text).
set -euo pipefail
cd "$(dirname "$0")/.."
npx vite build >/dev/null
.venv/bin/python -I scripts/make_audio.py public/media/short.wav
rm -rf shots/clean
NOCAP=1 NODE_PATH="$(npm root -g)" node scripts/frames.mjs shots/clean 30 2
ffmpeg -loglevel error -y -framerate 30 -i shots/clean/%04d.png -i public/media/short.wav \
  -c:v libx264 -preset slow -crf 16 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest \
  -movflags +faststart shots/clean.tmp.mp4
mv shots/clean.tmp.mp4 public/media/moonwalk-clean.mp4
echo "done: public/media/moonwalk-clean.mp4"

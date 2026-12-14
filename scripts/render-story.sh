#!/usr/bin/env bash
# Render a narrated story's 3D video WITHOUT captions or voice (Remotion adds both).
#   bash scripts/render-story.sh moonwalk-story
# -> public/media/<id>-clean.mp4 (picture + music/effects)
set -euo pipefail
cd "$(dirname "$0")/.."
ID="$1"
JSON="src/stories/$ID.json"
SECONDS_LEN=$(node -e "console.log(require('./$JSON').duration)")
[ -n "${SKIP_BUILD:-}" ] || npx vite build >/dev/null
mkdir -p shots
node scripts/story-cues.mjs "$ID" "shots/$ID-cues.json"
.venv/bin/python -I scripts/make_audio.py "public/media/$ID-music.wav" --story "$JSON" --cues "shots/$ID-cues.json"
rm -rf "shots/$ID"
STORY="$ID" SECONDS="$SECONDS_LEN" NOCAP=1 NODE_PATH="$(npm root -g)" node scripts/frames.mjs "shots/$ID" 30 2
ffmpeg -loglevel error -y -framerate 30 -i "shots/$ID/%04d.png" -i "public/media/$ID-music.wav" \
  -c:v libx264 -preset slow -crf 16 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest \
  -movflags +faststart "shots/$ID.tmp.mp4"
mv "shots/$ID.tmp.mp4" "public/media/$ID-clean.mp4"
echo "done: public/media/$ID-clean.mp4"

# Blocky avatar animations: Blender → Three.js

Blender builds and rigs the character. Three.js holds the keyframes and plays them.

```
blender/build_character.py   Blender script: model + rig → public/models/character.glb (+ .blend)
src/animations.js            Three.js keyframe clips (Idle, Walk, Run, Jump, Wave, Dance)
src/main.js, index.html      Viewer: clip picker, speed, blend time, turntable, orbit camera
scripts/screenshot.mjs       Headless check: one PNG per clip in shots/
```

## Tools
- **Blender 5.3.1**, installed as the official `bpy` module in `.venv` (headless, script-driven).
  Open `blender/out/character.blend` in desktop Blender 5.3+ to edit by hand, then export
  glTF Binary (.glb) to `public/models/character.glb`.
- **Three.js 0.187** + **Vite 8** (dev server and bundler).

## Commands
```bash
npm run model     # rebuild the GLB with Blender
npm run dev       # live viewer at http://localhost:5173 (#walk, #wave… pick a clip)
npm run build     # model + bundle into dist/ (static, works from any folder)
npm run shot      # screenshot every clip from dist/ into shots/
```

## Rig conventions
Bones: `Root, Torso, Head, LeftArm, RightArm, LeftLeg, RightLeg`. Every bone's rest rotation
is identity and the avatar faces +Z, so keyframes are plain Euler angles in degrees:
- limb `x < 0` swings forward, `x > 0` backward
- `LeftArm z > 0` / `RightArm z < 0` raises the arm out to the side
- `Root` position moves the whole body (bob, jump)

## Add an animation
In `src/animations.js`, write a function that returns
`new THREE.AnimationClip(name, duration, [rot(...), pos(...)])`, then add it to `CLIPS`.
A button for it appears in the viewer automatically.

---

# Sample short: 4-second vertical scene (`short.html`)

A full scene in the style of 3D Roblox Shorts: vertical 9:16, 1080×1920, 30 fps, with original music
and sound effects. Prompt: *"What if you were Michael Jackson?"*

```
blender/build_r15.py         15-part rig (elbows, wrists, knees, ankles), two outfits on one skeleton
src/short/choreo.js          choreography: poses, timing, easing, camera moves (pure function of time)
src/short/scene.js           stage, light-up floor, beams, crowd, bloom, sparkle burst, shockwave, glint
src/short/main.js            player: live 3D / rendered video, play, restart, scrub
scripts/make_audio.py        original 120 bpm groove + synced sound effects (no copyrighted music)
scripts/frames.mjs           captures exact frames in headless Chromium
scripts/render-short.sh      frames + audio -> public/media/short.mp4
```

```bash
npm run model:star     # rebuild the 15-part avatar in Blender
npm run render:short   # render public/media/short.mp4 (about a minute)
npm run dev            # then open http://localhost:5173/short.html
```

Shot list (seconds): 0–0.4 intro and caption pop · 0.4–0.8 spin, sparkle burst and outfit change ·
0.84 landing on the hat-touch pose with an impact ring · 1.3–2.9 moonwalk across light-up tiles ·
2.95–3.35 spin · 3.46–4.0 toe-stand finish with a glove glint and a slow push-in.

To make a new short: copy `choreo.js`, change the poses, keyframe times and camera keys,
then change the caption in `short.html` and run `npm run render:short`.

---

# Story captions with Remotion

The 3D scene is rendered clean (no text), then Remotion adds the hook title and the
story captions, which pop in word by word with the spoken word highlighted.

```
src/remotion/stories.ts      the scripts: title + timed story beats per video (edit this)
src/remotion/Captioned.tsx   caption look: title, word-by-word pop, punch words, readability band
src/remotion/index.tsx       one Remotion composition per story
remotion.config.ts           render settings (uses the machine's headless Chrome here)
scripts/render-clean.sh      3D render without captions -> public/media/moonwalk-clean.mp4
```

```bash
npm run render:clean                                   # clean 3D plate
npm run captions -- moonwalk public/media/moonwalk.mp4 # captioned final video
npm run captions:studio                                # Remotion's live editor, on your own computer
```

In a beat's text, `*word` makes a punch word (bigger, pink, then yellow when said).
Keep beats to 2–5 words and change them when the picture changes.

Remotion is free for individuals and small companies (3 people or fewer); larger companies need
a company licence. See https://www.remotion.dev/license.

---

# Narrated stories (voiceover by ElevenLabs, captions by Remotion)

One file holds each story's script and timing, shared by every step:
`src/stories/<id>.json`: title, voice direction, and the narration lines with start/end times.

```
src/stories/moonwalk-story.json        script + timing (the source of truth)
src/short/stories/moonwalk-story.js    3D choreography placed relative to the lines (+ shot list)
scripts/make_audio.py --story ...      music + effects timed to the same moments
scripts/render-story.sh <id>           clean 3D video -> public/media/<id>-clean.mp4
src/remotion/stories.ts                captions built from the lines; voice files + music ducking
scripts/sync-vo.mjs <id>               fit all timing to the real voice files
docs/voiceover-<id>.md                 the voiceover sheet: lines, delivery, file names
story.html                             player page for the story
```

Workflow for a new story:
1. Write the narration in `src/stories/<id>.json` and the choreography in `src/short/stories/<id>.js`.
2. Generate one voice file per line (ElevenLabs connector) into `public/media/vo/<id>/<n>.wav`.
3. Then run:

```bash
node scripts/sync-vo.mjs <id>
bash scripts/render-story.sh <id>
npm run captions -- <id> public/media/<id>.mp4
```

Without voice files, the same steps produce a preview timed to estimated line lengths.

## Stories so far

| id | length | page | video |
|---|---|---|---|
| `moonwalk-story` | 17 s | `story.html` | `public/media/moonwalk-story.mp4` |
| `mj-life` | 52 s (ElevenLabs voice) | `mj-life.html` | `public/media/mj-life.mp4` |

`mj-life` (a biography, 1958–2009) adds to the scene engine (all optional, see the top of `src/short/scene.js`):
extra avatars (the brothers, the kid at the end), kid-size scaling (Root bone scale), per-era rim light
colours, camera flashes (`flashes(t)`), hiding the crowd or the main avatar, and year badges in the
Remotion captions (a `year` on a line). `scripts/story-cues.mjs` exports the choreography's moments so the
soundtrack (`make_audio.py --cues`) lands on the same frames, including a shutter click for every flash.
Facts used are listed in `docs/voiceover-mj-life.md`.

Voice files from a TTS service usually need tidying before `sync-vo`: `scripts/tidy_vo.py <dir> [max_pause] [tempo]`
trims silence, caps pauses and can speed speech up (pitch kept) to hit a length target; the originals stay in `<dir>/raw/`.
`mj-life` used `tidy_vo.py public/media/vo/mj-life 0.3 1.18` (ElevenLabs `eleven_v4`, library voice "Liam – Friendly US Storyteller"). The silence threshold is relative to each file's peak, so softly delivered lines keep their words.

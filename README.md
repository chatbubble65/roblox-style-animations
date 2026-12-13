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

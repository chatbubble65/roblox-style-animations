// Choreography for the 4-second sample: "What if you were Michael Jackson?"
//
// Everything is a pure function of time t (seconds), so the live preview,
// scrubbing and the frame-by-frame video render all show identical frames.
//
// Angles are Euler degrees [x, y, z] relative to the rest pose (rest = identity):
//   limbs: x < 0 swings forward, x > 0 back. LeftUpperArm z > 0 / RightUpperArm z < 0 raise sideways.
//   LowerArm x < 0 bends the elbow forward. LowerLeg x > 0 bends the knee. Foot x > 0 lifts the heel.
//   Head / UpperTorso x > 0 leans forward. Root yaw 0 faces +Z (toward the opening camera), 90 faces +X.
import * as THREE from 'three';

export const DURATION = 4;

export const EASE = {
  lin: (u) => u,
  io: (u) => (u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2),
  out: (u) => 1 - (1 - u) ** 3,
  in: (u) => u ** 3,
  back: (u) => { const c = 1.9, k = c + 1; return 1 + k * (u - 1) ** 3 + c * (u - 1) ** 2; },
  snap: (u) => 1 - (1 - u) ** 5,
};

// Sample a channel: [[t, value[], easeIntoThisKey], ...]
export function sample(ch, t) {
  if (t <= ch[0][0]) return ch[0][1];
  for (let i = 1; i < ch.length; i++) {
    const [tb, vb, eb] = ch[i];
    if (t <= tb) {
      const [ta, va] = ch[i - 1];
      const u = EASE[eb || 'io']((t - ta) / (tb - ta));
      return va.map((a, j) => a + (vb[j] - a) * u);
    }
  }
  return ch[ch.length - 1][1];
}

// ---------------------------------------------------------------- poses
const P = (o) => o; // readability: a pose is { Bone: [x,y,z] }, missing bones = 0

export const STAND = P({ LeftUpperArm: [0, 0, 5], RightUpperArm: [0, 0, -5], LeftLowerArm: [-8, 0, 0], RightLowerArm: [-8, 0, 0] });
export const LOOK = P({ ...STAND, Head: [-4, -8, 4], UpperTorso: [0, -4, 0], LeftUpperArm: [4, 0, 8], RightUpperArm: [4, 0, -8], LowerTorso: [0, 0, 2] });
export const NOD = P({ ...STAND, Head: [8, 4, 0], UpperTorso: [3, 4, 0], LeftUpperArm: [10, 0, 10], RightUpperArm: [10, 0, -10] });
export const TUCK = P({
  LeftUpperArm: [-70, 0, -25], LeftLowerArm: [-95, 0, 0], RightUpperArm: [-70, 0, 25], RightLowerArm: [-95, 0, 0],
  RightUpperLeg: [-45, 0, 0], RightLowerLeg: [80, 0, 0], RightFoot: [25, 0, 0], Head: [-6, 0, 0],
});
// The hat-touch: right hand on the brim, left arm out, left knee popped in on its toe.
export const HAT_ARM = { RightUpperArm: [-150, 0, -18], RightLowerArm: [-62, 0, 0], RightHand: [10, 0, 0] };
export const HAT_TIP = P({
  ...HAT_ARM,
  LeftUpperArm: [8, 0, 42], LeftLowerArm: [-12, 0, 0], LeftHand: [0, 0, 10],
  Head: [14, -12, 0], UpperTorso: [5, -10, -3], LowerTorso: [0, 0, 5],
  LeftUpperLeg: [-16, 0, -10], LeftLowerLeg: [38, 0, 0], LeftFoot: [30, 0, 0], RightUpperLeg: [0, 0, 4],
});
// Moonwalk: toe leg (knee bent, heel up) + flat leg sliding back. A = left on toe.
export const mw = (toe, flat, slide, armSwing) => P({
  [`${toe}UpperLeg`]: [-35 + slide * 6, 0, 0], [`${toe}LowerLeg`]: [85 - slide * 8, 0, 0], [`${toe}Foot`]: [-5, 0, 0],
  [`${flat}UpperLeg`]: [4 + slide * 14, 0, 0], [`${flat}Foot`]: [-4 - slide * 14, 0, 0],
  UpperTorso: [7, 0, 0], LowerTorso: [0, 0, 0], Head: [4, 0, 0],
  LeftUpperArm: [-6 + armSwing, 0, 9], LeftLowerArm: [-38, 0, 0], LeftHand: [0, 0, 8],
  RightUpperArm: [-6 - armSwing, 0, -9], RightLowerArm: [-38, 0, 0], RightHand: [0, 0, -8],
});
export const SPIN = P({ ...TUCK, LeftUpperArm: [-30, 0, -5], RightUpperArm: [-30, 0, 5], LeftLowerArm: [-110, 0, 0], RightLowerArm: [-110, 0, 0] });
export const TOE = P({
  ...HAT_ARM,
  LeftUpperArm: [-18, 0, 38], LeftLowerArm: [-22, 0, 0], LeftHand: [0, 0, 18],
  Head: [6, -24, 2], UpperTorso: [-3, -8, 0],
  LeftUpperLeg: [0, 0, -2], RightUpperLeg: [0, 0, 2], LeftFoot: [62, 0, 0], RightFoot: [62, 0, 0],
});
export const TOE_HOLD = P({ ...TOE, Head: [9, -30, 3], LeftUpperArm: [-22, 0, 41] });

// [t, pose, ease into this key]
const BODY = [
  [0.0, LOOK], [0.3, NOD, 'io'],
  [0.42, TUCK, 'out'], [0.8, TUCK],
  [0.98, HAT_TIP, 'back'], [1.15, HAT_TIP],
  [1.3, mw('Left', 'Right', 0, 6), 'out'],
  [1.6, mw('Left', 'Right', 1, -6), 'lin'], [1.72, mw('Right', 'Left', 0, -6), 'snap'],
  [2.0, mw('Right', 'Left', 1, 6), 'lin'], [2.12, mw('Left', 'Right', 0, 6), 'snap'],
  [2.4, mw('Left', 'Right', 1, -6), 'lin'], [2.52, mw('Right', 'Left', 0, -6), 'snap'],
  [2.82, mw('Right', 'Left', 1, 6), 'lin'],
  [2.98, SPIN, 'out'], [3.3, SPIN],
  [3.48, TOE, 'back'], [4.0, TOE_HOLD, 'io'],
];

export const BONES = ['Root', 'LowerTorso', 'UpperTorso', 'Head',
  'LeftUpperArm', 'LeftLowerArm', 'LeftHand', 'RightUpperArm', 'RightLowerArm', 'RightHand',
  'LeftUpperLeg', 'LeftLowerLeg', 'LeftFoot', 'RightUpperLeg', 'RightLowerLeg', 'RightFoot'];

// Per-bone channels built from the full-pose keys.
const CH = Object.fromEntries(BONES.filter((b) => b !== 'Root').map((b) => [b, BODY.map(([t, pose, e]) => [t, pose[b] || [0, 0, 0], e])]));

// Root: position [x,y,z] and yaw (deg). Moonwalk travels backwards along -X.
const MW_END_X = -3.4;
const ROOT_POS = [
  [0, [0, 0, 0]], [0.45, [0, 0, 0]], [0.62, [0, 0.9, 0], 'out'], [0.8, [0, 0, 0], 'in'],
  [0.86, [0, -0.12, 0], 'out'], [1.0, [0, 0, 0], 'out'],
  [1.3, [0, -0.02, 0]], [2.9, [MW_END_X, -0.02, 0], 'lin'],
  [3.0, [MW_END_X, 0.05, 0], 'out'], [3.3, [MW_END_X, 0.05, 0]], [3.48, [MW_END_X, 0.52, 0], 'back'], [4, [MW_END_X, 0.52, 0]],
];
const ROOT_YAW = [
  [0, [0]], [0.42, [0]], [0.82, [720], 'io'], [1.15, [720]], [1.3, [810], 'io'],
  [2.92, [810]], [3.36, [1495], 'io'], [4, [1495]],
];

// Camera: position + look target, 9:16 framing.
const CAM = [
  [0.0, [1.2, 4.6, 19.5, 0, 3.7, 0]],
  [0.4, [0.4, 4.3, 18.0, 0, 3.6, 0], 'io'],
  [0.86, [0.6, 4.0, 15.8, 0, 3.4, 0], 'snap'],
  [1.25, [8.6, 3.4, 14.4, -0.1, 3.2, 0], 'io'],
  [2.9, [5.0, 3.1, 14.0, -3.5, 3.2, 0], 'lin'],
  [3.35, [2.6, 2.0, 15.6, -3.4, 3.05, 0], 'io'],
  [4.0, [4.2, 2.0, 15.4, -3.4, 3.2, 0], 'out'],
];

// ---------------------------------------------------------------- evaluation
const D = Math.PI / 180;
const _e = new THREE.Euler();

export function applyPose(bones, t) {
  for (const [name, ch] of Object.entries(CH)) {
    const [x, y, z] = sample(ch, t);
    bones[name].quaternion.setFromEuler(_e.set(x * D, y * D, z * D));
  }
  const [px, py, pz] = sample(ROOT_POS, t);
  // Subtle groove bob on the beat while moonwalking.
  const bob = t > 1.3 && t < 2.9 ? Math.abs(Math.sin((t - 1.3) * Math.PI * 2.5)) * 0.05 : 0;
  bones.Root.position.set(px, py + bob, pz);
  bones.Root.quaternion.setFromEuler(_e.set(0, sample(ROOT_YAW, t)[0] * D, 0));
}

export function cameraAt(camera, t) {
  const [x, y, z, tx, ty, tz] = sample(CAM, t);
  // Impact shake on the landings (decays fast, deterministic).
  const shake = (t0) => (t > t0 && t < t0 + 0.35 ? Math.exp(-(t - t0) * 14) * 0.12 : 0);
  const s = shake(0.84) + shake(3.46);
  camera.position.set(x + Math.sin(t * 91) * s, y + Math.sin(t * 77 + 1) * s, z);
  camera.lookAt(tx, ty, tz);
}

// When the outfit switches (inside the sparkle burst).
export const SWAP_T = 0.62;
// Moments for effects.
export const FX = { burst: 0.62, flash: [0.58, 0.78], land: 0.84, toeStand: 3.46, glint: 3.6 };

// Optional: bake the choreography into a standard THREE.AnimationClip (60 fps),
// e.g. to reuse it on another rig with the same bone names or export it.
export function bakeClip(fps = 60) {
  const n = Math.round(DURATION * fps) + 1;
  const times = Array.from({ length: n }, (_, i) => i / fps);
  const dummy = Object.fromEntries(BONES.map((b) => [b, new THREE.Object3D()]));
  const q = Object.fromEntries(BONES.map((b) => [b, []]));
  const p = [];
  for (const t of times) {
    applyPose(dummy, t);
    for (const b of BONES) q[b].push(...dummy[b].quaternion.toArray());
    p.push(...dummy.Root.position.toArray());
  }
  const tracks = BONES.map((b) => new THREE.QuaternionKeyframeTrack(`${b}.quaternion`, times, q[b]));
  tracks.push(new THREE.VectorKeyframeTrack('Root.position', times, p));
  return new THREE.AnimationClip('MoonwalkShort', DURATION, tracks);
}

// The 4-second sample as a choreography object (the scene accepts any object of this shape).
export const SAMPLE = {
  id: 'sample',
  duration: DURATION,
  applyPose,
  cameraAt,
  swapT: SWAP_T,
  fx: { burst: FX.burst, flash: FX.flash, land: [FX.land, FX.toeStand], glint: FX.glint },
};

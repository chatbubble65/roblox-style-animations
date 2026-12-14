// "The life of Michael Jackson" — a narrated biography short (about 49 s), told with blocky avatars.
//
// Every moment is placed relative to the voiceover lines in src/stories/mj-life.json, so when the
// real voiceover arrives (scripts/sync-vo.mjs rewrites the line times) the animation follows it.
// Shot list at the bottom. The flash timing is shared with scripts/make_audio.py (shutter clicks).
import * as THREE from 'three';
import STORY from '../../stories/mj-life.json';
import { sample, EASE, LOOK, STAND, TUCK, HAT_TIP, mw, SPIN, TOE, TOE_HOLD, BONES } from '../choreo.js';
import { FLASH_SLOTS } from '../scene.js';

const L = STORY.lines;
const s = L.map((l) => l.start);
const e = L.map((l) => l.end);
const D = STORY.duration;
const BEAT = 0.5;

// When a word is spoken: estimated from its position in the line (by characters).
function wordTime(i, word) {
  const text = L[i].text.replace(/\*/g, '');
  const at = text.toLowerCase().indexOf(word.toLowerCase());
  return s[i] + (e[i] - s[i]) * (Math.max(0, at) / text.length);
}
const clamp01 = (u) => Math.min(1, Math.max(0, u));
const ramp = (t, a, b) => clamp01((t - a) / (b - a));
const smooth = (t, a, b) => EASE.io(ramp(t, a, b));

// ---------------------------------------------------------------- the timeline (all from the voice lines)
const T = {
  brothersIn: s[1] + 0.25,                       // brothers pop in on line 2
  grooveOn: s[1] + 0.7,
  groupSpin: wordTime(2, 'number one') - 0.15,   // everyone spins on "number one"
  brothersOut: s[3] + 0.1,                       // "Then he goes solo."
  swap: wordTime(3, 'Thriller'),                 // outfit + grow up on "Thriller"
  mwStart: s[4] + 0.25,
  mwEnd: e[4] + 0.3,
  spin: s[5] + 0.15,
  toe: s[5] + 0.65,
  legend: e[5] - 0.6,
  fameStart: s[6],
  notGuilty: wordTime(6, 'not guilty'),
  rehearse: s[7] - 0.2,
  lightsOut: s[8] + 0.3,
  lookUp: wordTime(8, 'heart') - 0.8,
  hide: wordTime(8, 'heart') + 0.35,             // camera is looking up into the light: he's gone when it comes down
  kidIn: s[9] - 0.2,
  kidPick: wordTime(9, 'somewhere') + 0.1,
  kidMw: wordTime(9, 'still') - 0.1,
  confetti: wordTime(9, 'moonwalk'),
  ask: s[10],                                    // the closing question to the viewer
};
T.camDown = Math.max(T.hide + 0.6, e[8] - 0.9);  // hold on the light for a moment, then come down
const KID = 0.6;                                 // kid-sized avatar

// The moonwalk distance: from the centre back towards stage left.
const MW_X = -Math.min(6.5, 1.45 * (T.mwEnd - T.mwStart));
const WALK_END_X = -1.4;                         // where he ends up after walking through the cameras

// ---------------------------------------------------------------- poses
const P = (o) => o;
const WAVE_A = P({ ...STAND, RightUpperArm: [-15, 0, -140], RightLowerArm: [0, 0, -25], Head: [0, -6, -5] });
const WAVE_B = P({ ...WAVE_A, RightLowerArm: [0, 0, 22], RightHand: [0, 0, 12] });
const SHY = P({ ...STAND, Head: [10, 10, 4], LeftUpperArm: [-12, 0, -8], RightUpperArm: [-12, 0, 8], LeftLowerArm: [-50, 0, 0], RightLowerArm: [-50, 0, 0] });
const SING = P({ ...STAND, Head: [-10, 0, 0], RightUpperArm: [-70, 0, 10], RightLowerArm: [-90, 0, 0], RightHand: [0, 0, 0], LeftUpperArm: [-20, 0, 30], LeftLowerArm: [-30, 0, 0] });
const CHEER = P({ LeftUpperArm: [-10, 0, 150], RightUpperArm: [-10, 0, -150], LeftLowerArm: [0, 0, 10], RightLowerArm: [0, 0, -10], Head: [-12, 0, 0] });
const LEGEND = P({
  RightUpperArm: [-172, 0, -22], RightLowerArm: [-8, 0, 0], LeftUpperArm: [-150, 0, 18], LeftLowerArm: [-62, 0, 0], LeftHand: [10, 0, 0],
  Head: [-8, -14, 0], UpperTorso: [-4, -6, 0], LowerTorso: [0, 0, -4],
  RightUpperLeg: [-16, 0, 10], RightLowerLeg: [38, 0, 0], RightFoot: [30, 0, 0], LeftUpperLeg: [0, 0, -4],
});
const SHIELD = P({
  RightUpperArm: [-105, 0, 32], RightLowerArm: [-80, 0, 0], RightHand: [0, 0, 0],            // forearm across the face
  LeftUpperArm: [6, 0, 10], LeftLowerArm: [-20, 0, 0], Head: [22, -14, 0], UpperTorso: [10, 0, 0],
});
const RELIEF = P({ ...STAND, Head: [-14, 0, 0], UpperTorso: [-5, 0, 0], LeftUpperArm: [0, 0, 22], RightUpperArm: [0, 0, -22], LeftLowerArm: [-20, 0, 0], RightLowerArm: [-20, 0, 0] });
const POINT = P({ ...STAND, RightUpperArm: [-95, 0, -30], RightLowerArm: [0, 0, 0], LeftUpperArm: [0, 0, 30], LeftLowerArm: [-60, 0, 0], Head: [0, -20, 0] });
const LOOK_UP = P({ ...STAND, Head: [-34, 0, 0], UpperTorso: [-8, 0, 0], LeftUpperArm: [0, 0, 14], RightUpperArm: [0, 0, -14] });
const BEND = P({
  UpperTorso: [40, 0, 0], LowerTorso: [10, 0, 0], Head: [10, 0, 0],
  RightUpperArm: [-60, 0, 5], RightLowerArm: [-10, 0, 0], LeftUpperArm: [-20, 0, 10],
  LeftUpperLeg: [-30, 0, 0], LeftLowerLeg: [60, 0, 0], LeftFoot: [-25, 0, 0], RightUpperLeg: [-30, 0, 0], RightLowerLeg: [60, 0, 0], RightFoot: [-25, 0, 0],
});
const ASK = P({ ...STAND, RightUpperArm: [-88, 0, -6], RightLowerArm: [-4, 0, 0], LeftUpperArm: [-10, 0, 34], LeftLowerArm: [-80, 0, 0], LeftHand: [0, 0, 20], Head: [-6, 0, 10], UpperTorso: [-3, 0, 4] });
const ASK2 = P({ ...ASK, Head: [-8, 6, -8], RightUpperArm: [-92, 0, -4] });
const ADMIRE = P({ ...STAND, RightUpperArm: [-75, 0, 18], RightLowerArm: [-62, 0, 0], Head: [18, -10, 6], LeftUpperArm: [-35, 0, -8], LeftLowerArm: [-70, 0, 0] });

// Jackson-5 style step-touch: side to side on the beat, finger snaps; `big` adds the "point up" move.
function groove(t, big = 0, phase = 0) {
  const u = Math.PI * (t / BEAT) + phase;
  const side = Math.sin(u);
  const bounce = Math.abs(Math.cos(u));
  const lift = (k) => Math.max(0, k * side);
  const pose = {
    LowerTorso: [0, 0, 7 * side], UpperTorso: [-2, 6 * side, -5 * side], Head: [-4 + 4 * bounce, 8 * side, 6 * side],
    LeftUpperArm: [-28 + 10 * side, 0, 22], LeftLowerArm: [-95, 0, 0], LeftHand: [0, 0, 10 * side],
    RightUpperArm: [-28 - 10 * side, 0, -22], RightLowerArm: [-95, 0, 0], RightHand: [0, 0, 10 * side],
    LeftUpperLeg: [-22 * lift(-1), 0, -4], LeftLowerLeg: [40 * lift(-1), 0, 0], LeftFoot: [10 * lift(-1), 0, 0],
    RightUpperLeg: [-22 * lift(1), 0, 4], RightLowerLeg: [40 * lift(1), 0, 0], RightFoot: [10 * lift(1), 0, 0],
  };
  if (big) {
    const up = clamp01(side * 2) * big, upL = clamp01(-side * 2) * big;
    pose.RightUpperArm = pose.RightUpperArm.map((v, i) => v + ([-140, 0, -10][i] - v) * up);
    pose.RightLowerArm = pose.RightLowerArm.map((v, i) => v + ([0, 0, 0][i] - v) * up);
    pose.LeftUpperArm = pose.LeftUpperArm.map((v, i) => v + ([-140, 0, 10][i] - v) * upL);
    pose.LeftLowerArm = pose.LeftLowerArm.map((v, i) => v + ([0, 0, 0][i] - v) * upL);
  }
  return { pose, dpos: [0.32 * side, -0.07 * bounce, 0] };
}

// A walk cycle (legs + arms); speed in steps per second.
function walk(t, speed = 2.2, armsToo = true) {
  const u = t * speed * Math.PI;
  const sw = Math.sin(u);
  const knee = (k) => 35 * Math.max(0, Math.sin(u + k));
  const pose = {
    LeftUpperLeg: [-26 * sw, 0, 0], RightUpperLeg: [26 * sw, 0, 0],
    LeftLowerLeg: [knee(Math.PI / 2), 0, 0], RightLowerLeg: [knee(-Math.PI / 2), 0, 0],
  };
  if (armsToo) Object.assign(pose, { LeftUpperArm: [22 * sw, 0, 6], RightUpperArm: [-22 * sw, 0, -6], LeftLowerArm: [-18, 0, 0], RightLowerArm: [-18, 0, 0] });
  return { pose, dpos: [0, 0.06 * Math.abs(Math.cos(u)), 0] };
}

// Moonwalk keys between t0 and t1 (half-steps of about 0.4 s), as in the 17 s story.
function moonwalkKeys(t0, t1) {
  const n = Math.max(2, Math.floor((t1 - t0) / 0.42));
  const step = (t1 - t0) / n;
  const keys = [];
  for (let k = 0; k <= n; k++) {
    const t = t0 + k * step;
    const lt = k % 2 === 0;
    const [toe, flat] = lt ? ['Left', 'Right'] : ['Right', 'Left'];
    keys.push([t, mw(toe, flat, 0, lt ? 6 : -6), k ? 'snap' : 'out']);
    if (k < n) keys.push([t + step * 0.72, mw(toe, flat, 1, lt ? -6 : 6), 'lin']);
  }
  return { keys, step };
}

// ---------------------------------------------------------------- actors
// keys: full-pose keys; layers: procedural moves blended in over [a, b] with a fade.
const DEG = Math.PI / 180;
const _e = new THREE.Euler();
function actor({ keys, layers = [], pos, yaw, scale }) {
  const CH = Object.fromEntries(BONES.filter((b) => b !== 'Root').map((b) => [b, keys.map(([t, pose, ez]) => [t, pose[b] || [0, 0, 0], ez])]));
  return function applyPose(bones, t) {
    const out = {};
    for (const [name, ch] of Object.entries(CH)) out[name] = sample(ch, t);
    const d = [0, 0, 0];
    for (const ly of layers) {
      const w = Math.min(smooth(t, ly.a - ly.fade, ly.a), 1 - smooth(t, ly.b, ly.b + ly.fade));
      if (w <= 0) continue;
      const { pose, dpos = [0, 0, 0] } = ly.fn(t);
      for (const [b, v] of Object.entries(pose)) out[b] = out[b].map((x, i) => x + (v[i] - x) * w);
      dpos.forEach((v, i) => (d[i] += v * w));
    }
    for (const [name, [x, y, z]] of Object.entries(out)) bones[name].quaternion.setFromEuler(_e.set(x * DEG, y * DEG, z * DEG));
    const k = sample(scale, t)[0];
    const [px, py, pz] = sample(pos, t);
    bones.Root.position.set(px + d[0] * k, py + d[1] * k, pz + d[2] * k);
    bones.Root.quaternion.setFromEuler(_e.set(0, sample(yaw, t)[0] * DEG, 0));
    bones.Root.scale.setScalar(Math.max(1e-3, k));
  };
}

// --- Michael (main avatar)
const MW = moonwalkKeys(T.mwStart, T.mwEnd);
const MAIN_KEYS = [
  [0, SHY], [s[0] + 0.8, LOOK, 'io'], [s[0] + 1.3, WAVE_A, 'out'], [s[0] + 1.6, WAVE_B], [s[0] + 1.9, WAVE_A], [s[0] + 2.3, SHY, 'io'],
  [T.brothersIn, SHY], [T.brothersIn + 0.4, SING, 'out'],
  [T.brothersOut, SING], [T.brothersOut + 0.4, ADMIRE, 'io'], [T.swap - 0.3, ADMIRE],
  [T.swap - 0.18, TUCK, 'out'], [T.swap + 0.2, TUCK], [T.swap + 0.38, HAT_TIP, 'back'], [T.mwStart - 0.15, HAT_TIP],
  ...MW.keys,
  [T.spin, SPIN, 'out'], [T.spin + 0.32, SPIN], [T.toe, TOE, 'back'], [T.legend - 0.1, TOE_HOLD, 'io'], [T.legend + 0.25, LEGEND, 'back'],
  [T.fameStart + 0.1, LEGEND], [T.fameStart + 0.55, SHIELD, 'out'], [T.notGuilty - 0.05, SHIELD], [T.notGuilty + 0.5, RELIEF, 'io'],
  [T.rehearse + 0.2, RELIEF], [T.rehearse + 0.6, HAT_TIP, 'back'], [T.rehearse + 1.3, HAT_TIP], [T.rehearse + 1.6, POINT, 'back'],
  [s[8], POINT], [T.lookUp, STAND, 'io'], [T.lookUp + 0.8, LOOK_UP, 'io'], [D, LOOK_UP],
];
const main = actor({
  keys: MAIN_KEYS,
  layers: [
    { a: T.grooveOn, b: T.groupSpin - 0.1, fade: 0.3, fn: (t) => groove(t, ramp(t, s[2], s[2] + 0.6)) },
    { a: T.groupSpin + 0.45, b: T.brothersOut, fade: 0.25, fn: (t) => groove(t, 1) },
    { a: T.fameStart + 0.5, b: T.notGuilty, fade: 0.35, fn: (t) => walk(t, 1.6, false) },
    { a: T.rehearse + 2.0, b: s[8] - 0.2, fade: 0.3, fn: (t) => groove(t, 0.5) },
  ],
  pos: [
    [0, [0, 0, 1.2]], [T.swap - 0.22, [0, 0, 1.2]], [T.swap, [0, 0.9, 1.0], 'out'], [T.swap + 0.2, [0, 0, 0.8], 'in'],
    [T.swap + 0.26, [0, -0.12, 0.8], 'out'], [T.swap + 0.4, [0, 0, 0.8], 'out'],
    [T.mwStart, [0, -0.02, 0.8]], [T.mwEnd, [MW_X, -0.02, 0.8], 'lin'],
    [T.spin, [MW_X, 0.05, 0.8], 'out'], [T.spin + 0.32, [MW_X, 0.05, 0.8]], [T.toe, [MW_X, 0.52, 0.8], 'back'],
    [T.legend - 0.1, [MW_X, 0.52, 0.8]], [T.legend + 0.25, [MW_X, 0, 0.8], 'out'],
    [T.fameStart + 0.5, [MW_X, 0, 0.8]], [T.notGuilty, [WALK_END_X, 0, 1.2], 'lin'], [D, [WALK_END_X, 0, 1.2]],
  ],
  yaw: [
    [0, [0]], [T.groupSpin, [0]], [T.groupSpin + 0.45, [360], 'io'], [T.swap - 0.22, [360]], [T.swap + 0.22, [1080], 'io'],
    [T.mwStart - 0.15, [1080]], [T.mwStart, [1170], 'io'], [T.spin, [1170]], [T.spin + 0.45, [1855], 'io'],
    [T.legend - 0.1, [1855]], [T.legend + 0.25, [1800], 'io'],
    [T.fameStart + 0.3, [1800]], [T.fameStart + 0.6, [1800 + 70], 'io'], [T.notGuilty, [1870]], [T.notGuilty + 0.4, [1800], 'io'],
    [D, [1800]],
  ],
  scale: [[0, [KID]], [T.swap - 0.05, [KID]], [T.swap + 0.2, [1], 'back'], [D, [1]]],
});

// --- the brothers (same groove, smaller to bigger) and the kid at the very end
const BROTHERS = [
  { x: -2.2, z: -0.6, k: 0.72, tint: { Shirt: '#f2a93b', Pants: '#7a3e1d' }, delay: 0.0, phase: 0 },
  { x: 2.2, z: -0.6, k: 0.76, tint: { Shirt: '#d94e3a', Pants: '#4a2a5e' }, delay: 0.12, phase: 0 },
  { x: -3.7, z: -2.8, k: 0.84, tint: { Shirt: '#3fb27f', Pants: '#2d2a4a' }, delay: 0.24, phase: 0 },
  { x: 3.7, z: -2.8, k: 0.88, tint: { Shirt: '#8b5cff', Pants: '#6b4a2a' }, delay: 0.36, phase: 0 },
];
const brotherExtras = BROTHERS.map((b) => ({
  tint: b.tint,
  visible: (t) => t > T.brothersIn + b.delay - 0.01 && t < T.brothersOut + 0.45 + b.delay,
  applyPose: actor({
    keys: [[0, SING], [T.grooveOn, SING], [T.brothersOut, SING], [T.brothersOut + 0.3, CHEER, 'out'], [D, CHEER]],
    layers: [
      { a: T.grooveOn, b: T.groupSpin - 0.1, fade: 0.3, fn: (t) => groove(t, ramp(t, s[2], s[2] + 0.6), b.phase) },
      { a: T.groupSpin + 0.45, b: T.brothersOut, fade: 0.25, fn: (t) => groove(t, 1, b.phase) },
    ],
    pos: [[0, [b.x, 0, b.z]]],
    yaw: [[0, [0]], [T.groupSpin, [0]], [T.groupSpin + 0.45, [360], 'io'], [D, [360]]],
    scale: [
      [0, [0]], [T.brothersIn + b.delay, [0]], [T.brothersIn + b.delay + 0.3, [b.k], 'back'],
      [T.brothersOut + b.delay, [b.k]], [T.brothersOut + b.delay + 0.35, [0], 'in'], [D, [0]],
    ],
  }),
}));

const KID_START_X = 5.5, PICK_X = WALK_END_X + 0.9;
const KMW = moonwalkKeys(T.kidMw + 0.2, T.ask - 0.2);
const KID_END_X = PICK_X - Math.min(3.2, 1.3 * (T.ask - 0.4 - T.kidMw));
const kidExtra = {
  tint: { Shirt: '#e8473f', Pants: '#2c3e78' },
  visible: (t) => t > T.kidIn,
  applyPose: actor({
    keys: [
      [0, STAND], [T.kidPick - 0.55, STAND], [T.kidPick - 0.1, BEND, 'out'], [T.kidPick + 0.15, BEND],
      [T.kidPick + 0.55, ADMIRE, 'io'], [T.kidMw - 0.1, ADMIRE], [T.kidMw + 0.15, HAT_TIP, 'back'],
      ...KMW.keys,
      [T.ask + 0.15, ASK, 'back'], [T.ask + 1.4, ASK2, 'io'], [D, ASK, 'io'],
    ],
    layers: [{ a: T.kidIn + 0.2, b: T.kidPick - 0.55, fade: 0.2, fn: (t) => walk(t, 2.6) }],
    pos: [[0, [KID_START_X, 0, 1.6]], [T.kidIn, [KID_START_X, 0, 1.6]], [T.kidPick - 0.5, [PICK_X, 0, 1.6], 'lin'],
      [T.kidMw + 0.2, [PICK_X, 0, 1.6]], [T.ask - 0.2, [KID_END_X, 0, 1.6], 'lin'], [D, [KID_END_X, 0, 1.6]]],
    yaw: [[0, [-90]], [T.kidPick - 0.5, [-90]], [T.kidPick - 0.2, [-20], 'io'], [T.kidMw, [-20]], [T.kidMw + 0.25, [90], 'io'],
      [T.ask - 0.2, [90]], [T.ask + 0.15, [0], 'io'], [D, [0]]],
    scale: [[0, [KID]]],
  }),
};

// ---------------------------------------------------------------- camera (position + look target)
const midMW = (T.mwStart + T.mwEnd) / 2;
const CAM = [
  [0, [0, 3.2, 22, 0, 2.6, 0.8]],
  [e[0] - 0.4, [0, 2.8, 15.5, 0, 2.2, 1.2], 'io'],                       // slow push-in on little Michael
  [T.brothersIn + 0.5, [0, 4.0, 30, 0, 2.5, -0.8], 'io'],                // pull back: the brothers
  [s[2] + 0.3, [3.0, 3.8, 29, 0, 2.5, -0.8], 'io'],                      // drift for the Motown years
  [T.groupSpin + 0.6, [-3.0, 3.6, 28.5, 0, 2.5, -0.8], 'io'],
  [T.brothersOut + 0.2, [-1, 3.6, 24, 0, 2.6, 0], 'io'],
  [T.swap - 0.25, [0.3, 3.6, 16.5, 0, 3.0, 0.8], 'io'],                  // push in for the change
  [T.swap + 0.35, [0.6, 4.0, 16.5, 0, 3.4, 0.8], 'snap'],
  [T.mwStart - 0.1, [1.0, 3.8, 16.6, 0, 3.3, 0.8], 'io'],
  [T.mwStart + 0.5, [8.6, 3.4, 15.2, -0.4, 3.2, 0.8], 'io'],             // 3/4 front for the moonwalk
  [T.mwEnd, [MW_X + 8.4, 3.1, 14.8, MW_X - 0.1, 3.2, 0.8], 'lin'],
  [T.toe, [MW_X + 6, 2.2, 15.6, MW_X, 3.3, 0.8], 'io'],                  // low angle: the King of Pop
  [T.legend + 0.3, [MW_X + 3, 3.0, 17.5, MW_X, 4.0, 0.8], 'io'],
  [T.fameStart + 0.6, [MW_X + 2.4, 4.4, 19.5, MW_X + 0.6, 3.0, 0.8], 'io'],  // high, uneasy angle among the cameras
  [T.notGuilty, [WALK_END_X + 1.4, 4.2, 18.5, WALK_END_X, 3.2, 1.2], 'lin'],
  [T.notGuilty + 1.0, [WALK_END_X + 0.6, 3.8, 16.5, WALK_END_X, 3.5, 1.2], 'io'],
  [T.rehearse + 0.3, [WALK_END_X + 4, 3.4, 18, WALK_END_X, 3.3, 1.2], 'io'], // rehearsal, empty arena
  [s[8] - 0.1, [WALK_END_X + 1.2, 3.6, 17, WALK_END_X, 3.4, 1.2], 'io'],
  [T.lookUp, [WALK_END_X + 0.4, 3.4, 16.5, WALK_END_X, 3.6, 1.2], 'io'],
  [T.hide - 0.2, [WALK_END_X + 0.2, 2.6, 15.5, WALK_END_X - 0.3, 13, -1.5], 'io'], // tilt up into the light
  [T.camDown - 0.1, [WALK_END_X + 0.2, 2.6, 15.5, WALK_END_X - 0.3, 13.2, -1.5], 'lin'],
  [T.camDown + 1.1, [WALK_END_X + 0.8, 4.2, 12.5, WALK_END_X, 0.6, 1.2], 'io'], // down to the glove on the empty stage
  [T.kidIn + 0.4, [WALK_END_X + 2.4, 3.2, 17, WALK_END_X + 1.6, 2.0, 1.4], 'io'],
  [T.kidPick, [PICK_X + 0.8, 2.6, 14.5, PICK_X, 1.8, 1.6], 'io'],         // the kid picks it up
  [T.kidMw + 0.3, [PICK_X + 4.5, 2.8, 15.5, PICK_X - 0.8, 2.1, 1.6], 'io'],
  [T.ask - 0.2, [KID_END_X + 4.3, 3.4, 17, KID_END_X + 0.2, 2.4, 1.6], 'lin'],
  [T.ask + 0.5, [KID_END_X + 0.4, 2.7, 12.5, KID_END_X, 2.3, 1.6], 'io'],   // the kid asks the viewer
  [D, [KID_END_X + 0.3, 2.6, 11.2, KID_END_X, 2.3, 1.6], 'lin'],
];
const LANDS = [T.groupSpin + 0.45, T.swap + 0.26, T.toe, T.legend + 0.25];
function cameraAt(camera, t) {
  const [x, y, z, tx, ty, tz] = sample(CAM, t);
  let shake = 0;
  for (const t0 of LANDS) if (t > t0 && t < t0 + 0.35) shake += Math.exp(-(t - t0) * 14) * 0.12;
  camera.position.set(x + Math.sin(t * 91) * shake, y + Math.sin(t * 77 + 1) * shake, z);
  camera.lookAt(tx, ty, tz);
}

// ---------------------------------------------------------------- camera flashes (shared with make_audio.py)
// Deterministic: at 15 checks per second during the fame years, each check fires 0-2 flashes.
function lcg(seed) {
  return () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
}
export function flashEvents(t0 = T.fameStart + 0.2, t1 = T.notGuilty) {
  const ev = [];
  for (let k = Math.ceil(t0 * 15); k < t1 * 15; k++) {
    const r = lcg(k * 733 + 11);
    for (let j = 0; j < 2; j++) if (r() < 0.42) ev.push([k / 15, Math.floor(r() * FLASH_SLOTS)]);
  }
  return ev;
}
const FLASHES = flashEvents();

// ---------------------------------------------------------------- lights
const C = (h) => new THREE.Color(h);
const RIMS = {
  warm: [C('#ffb347'), C('#ff7a3f')],   // the 60s/70s
  pop: [C('#ff3fa4'), C('#2fd6ff')],    // the King of Pop
  cold: [C('#6f8cff'), C('#9aa7c7')],   // the hard years
  work: [C('#dfe6ff'), C('#dfe6ff')],   // rehearsal
  gold: [C('#ffd27a'), C('#ffcf8a')],   // legacy
};
const mix = (a, b, u) => [a[0].clone().lerp(b[0], u), a[1].clone().lerp(b[1], u)];
function rim(t) {
  if (t < T.swap) return RIMS.warm;
  if (t < T.fameStart) return mix(RIMS.warm, RIMS.pop, ramp(t, T.swap - 0.05, T.swap + 0.15));
  if (t < T.rehearse) return mix(RIMS.pop, RIMS.cold, ramp(t, T.fameStart, T.fameStart + 0.8));
  if (t < T.kidIn) return mix(RIMS.cold, RIMS.work, ramp(t, T.rehearse, T.rehearse + 0.5));
  return mix(RIMS.work, RIMS.gold, ramp(t, T.kidIn, T.kidIn + 1.5));
}
function stage(t) {
  if (t < T.brothersIn) return 0.1;
  if (t < s[2]) return 0.1 + 0.3 * ramp(t, T.brothersIn, T.brothersIn + 0.6);
  if (t < T.swap - 0.05) return 0.4 + 0.35 * ramp(t, s[2], s[2] + 0.8);
  if (t < T.fameStart) return 0.75 + 0.25 * ramp(t, T.swap - 0.05, T.swap + 0.15);
  if (t < T.notGuilty) return 1 - 0.8 * ramp(t, T.fameStart, T.fameStart + 0.8);
  if (t < T.rehearse) return 0.2 + 0.15 * ramp(t, T.notGuilty, T.notGuilty + 1);
  if (t < T.lightsOut) return 0.35 + 0.2 * ramp(t, T.rehearse, T.rehearse + 0.5);
  if (t < T.kidIn) return 0.55 * (1 - ramp(t, T.lightsOut, T.lightsOut + 1.6));
  return 0.6 * ramp(t, T.kidIn, T.kidIn + 2.5) + 0.25 * ramp(t, T.kidMw, T.kidMw + 1);
}
function hype(t) {
  if (t < s[2]) return 0;
  if (t < T.swap) return 0.35 * ramp(t, s[2], s[2] + 1);
  if (t < s[5]) return 0.4 + 0.4 * ramp(t, T.mwStart, T.mwEnd);
  if (t < T.fameStart) return 1;
  if (t < T.kidMw) return 0;
  return 0.75 * ramp(t, T.kidMw, T.kidMw + 1.2);
}

export const MJ_LIFE = {
  id: 'mj-life',
  title: STORY.title,
  duration: D,
  applyPose: main,
  cameraAt,
  swapT: T.swap,
  outfit: (t) => (t >= T.swap ? 'star' : 'default'),
  visible: (t) => t < T.hide,
  crowd: (t) => !(t > T.rehearse && t < T.kidMw),          // empty arena for the rehearsal and the goodbye
  rim,
  stage,
  hype,
  flashes: (t) => FLASHES.filter(([ft]) => t >= ft && t < ft + 1 / 15).map(([, slot]) => slot),
  extras: [...brotherExtras, kidExtra],
  fx: {
    burst: T.swap,
    flash: [T.swap - 0.05, T.swap + 0.16],
    land: LANDS,
    glint: D + 1,              // no glint: the main avatar is gone by the end
    confetti: T.kidMw - 1.2,
  },
  // The glove: left on the empty stage when he is gone, then picked up by a kid.
  glove: (t, hand, extraHand) => {
    if (t < T.hide) return null;
    if (t < T.kidPick) return { pos: [WALK_END_X + 0.4, 0.2, 1.4], spin: 0.5, scale: 0.75, light: 2 };
    const h = extraHand(BROTHERS.length);
    const u = EASE.out(ramp(t, T.kidPick, T.kidPick + 0.25));
    return { pos: [WALK_END_X + 0.4 + (h.x - WALK_END_X - 0.4) * u, 0.25 + (h.y + 0.05 - 0.25) * u, 1.4 + (h.z - 1.4) * u], spin: 0.5, scale: 0.75 - 0.2 * u, light: 2 - 1.8 * u, glow: 1 - 0.7 * u };
  },
  // Exposed for checks.
  times: T,
};

/* Shot list (follows the voiceover):
   1  1958 — little Michael alone on a dark stage under one warm spotlight. Shy, a small wave. Slow push-in.
   2  1964 — his brothers pop in around him; warm lights come up; they all start the step-touch groove.
   3  1969 — the Jackson 5 on a brighter stage, the crowd appears; bigger moves, a group spin on "number one".
   4  1982 — the brothers pop out ("goes solo"); on "Thriller": spin, sparkle burst, flash, he grows up into the
         sequin jacket and fedora; the stage explodes into pink and cyan.
   5  1983 — three-quarter shot of the moonwalk across the light-up floor; phones go up.
   6  King of Pop — spin, toe-stand, glove to the sky; the crowd goes wild. Low angle.
   7  2005 — lights go cold and dim; camera flashes everywhere. He walks through them shielding his face.
         On "not guilty" the flashes stop; he lowers his arm and looks up.
   8  2009 — empty arena under work lights: rehearsing the hat-tip, pointing, grooving.
   9  The lights go out to one spotlight. He looks up into it; the camera follows the light up.
         When it comes back down, the stage is empty: only the glove, in the spotlight.
   10 Warm light returns. A kid walks in, picks up the glove, and tries a moonwalk. Phones go up, confetti.
   11 The question: the kid turns to the camera and points at the viewer. Close-up, slow push-in.
*/

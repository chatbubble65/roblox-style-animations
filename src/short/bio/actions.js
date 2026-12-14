// Pose clips for the biography avatars. ACTIONS[name](u, o) -> { pose, root? }
//   u: seconds since the action started; o: options from the scene.
//   pose: { Bone: [x, y, z] } Euler degrees (rest = identity; see ../choreo.js for the sign conventions:
//         limbs x < 0 swing forward; LeftUpperArm z > 0 / RightUpperArm z < 0 raise sideways;
//         LowerArm x < 0 bends the elbow; LowerLeg x > 0 bends the knee; Head/UpperTorso x > 0 lean forward).
//   root: { pos: [x, y, z] (avatar-local offset), rot: [x, y, z] degrees }
import { STAND, LOOK, NOD, HAT_TIP, mw } from '../choreo.js';

const S = Math.sin, C = Math.cos, PI2 = Math.PI * 2;
const pos = (x) => Math.max(0, x);
const merge = (...ps) => Object.assign({}, ...ps);

function walkPose(u, { speed = 1, amp = 1, swagger = 0 } = {}) {
  const w = u * PI2 * 1.7 * speed;
  const a = 28 * amp;
  return {
    pose: {
      LeftUpperLeg: [-a * S(w), swagger * 25, 0], RightUpperLeg: [a * S(w), -swagger * 25, 0],
      LeftLowerLeg: [pos(-S(w + 0.9)) * 45 * amp, 0, 0], RightLowerLeg: [pos(S(w + 0.9)) * 45 * amp, 0, 0],
      LeftFoot: [0, 0, 0], RightFoot: [0, 0, 0],
      LeftUpperArm: [a * 0.8 * S(w), 0, 6], RightUpperArm: [-a * 0.8 * S(w), 0, -6],
      LeftLowerArm: [-15, 0, 0], RightLowerArm: [-15, 0, 0],
      UpperTorso: [3, 4 * S(w), 0], Head: [0, -3 * S(w), 0],
    },
    root: { pos: [0, Math.abs(S(w)) * 0.12 * amp, 0], rot: [0, 0, swagger * 4 * S(w)] },
  };
}

const SIT = {
  LeftUpperLeg: [-88, 0, -4], RightUpperLeg: [-88, 0, 4], LeftLowerLeg: [88, 0, 0], RightLowerLeg: [88, 0, 0],
  LeftUpperArm: [-28, 0, 6], RightUpperArm: [-28, 0, -6], LeftLowerArm: [-50, 0, 0], RightLowerArm: [-50, 0, 0],
};
const SIT_ROOT = { pos: [0, -0.62, 0] };
const GUARD = {
  LeftUpperArm: [-62, 0, -22], RightUpperArm: [-62, 0, 22], LeftLowerArm: [-118, 0, 0], RightLowerArm: [-118, 0, 0],
  LeftUpperLeg: [-18, 0, 6], RightUpperLeg: [8, 0, -6], LeftLowerLeg: [24, 0, 0], RightLowerLeg: [20, 0, 0],
  UpperTorso: [8, 20, 0], Head: [4, -18, 0],
};

export const ACTIONS = {
  stand: () => ({ pose: STAND }),
  idle: (u) => ({ pose: merge(STAND, { UpperTorso: [S(u * 2) * 1.5, S(u * 0.6) * 3, 0], Head: [S(u * 0.9) * 2, S(u * 0.7) * 6, 0], LeftUpperArm: [S(u * 1.3) * 3, 0, 5], RightUpperArm: [-S(u * 1.3) * 3, 0, -5] }) }),
  look: (u) => ({ pose: merge(LOOK, { Head: [-4, -8 + S(u * 1.2) * 18, 4] }) }),
  lookup: (u) => ({ pose: merge(STAND, { Head: [-32, S(u) * 5, 0], UpperTorso: [-8, 0, 0], LeftUpperArm: [0, 0, 14], RightUpperArm: [0, 0, -14] }) }),
  lookdown: (u) => ({ pose: merge(STAND, { Head: [30, S(u * 0.7) * 4, 0], UpperTorso: [8, 0, 0] }) }),
  nod: (u) => ({ pose: merge(NOD, { Head: [8 + S(u * 6) * 8, 4, 0] }) }),
  walk: (u, o) => walkPose(u, o),
  strut: (u, o) => walkPose(u, { ...o, swagger: 0.6 }),
  waddle: (u, o = {}) => { // turned-out feet, stiff knees, side to side (the Tramp)
    const w = u * PI2 * 1.8 * (o.speed || 1);
    return {
      pose: {
        LeftUpperLeg: [-18 * S(w), 35, -6], RightUpperLeg: [18 * S(w), -35, 6], LeftFoot: [0, 0, 0], RightFoot: [0, 0, 0],
        LeftUpperArm: [10 * S(w), 0, 14], RightUpperArm: [-40, 0, -14], RightLowerArm: [-30, 0, 0], LeftLowerArm: [-10, 0, 0],
        UpperTorso: [-4, 0, 6 * S(w)], Head: [-4, 0, -5 * S(w)],
      },
      root: { pos: [0, Math.abs(S(w)) * 0.1, 0], rot: [0, 0, 7 * S(w)] },
    };
  },
  run: (u, o = {}) => {
    const w = u * PI2 * 2.6 * (o.speed || 1);
    return {
      pose: {
        LeftUpperLeg: [-55 * S(w), 0, 0], RightUpperLeg: [55 * S(w), 0, 0],
        LeftLowerLeg: [20 + pos(-S(w + 1)) * 85, 0, 0], RightLowerLeg: [20 + pos(S(w + 1)) * 85, 0, 0],
        LeftUpperArm: [50 * S(w), 0, 8], RightUpperArm: [-50 * S(w), 0, -8], LeftLowerArm: [-85, 0, 0], RightLowerArm: [-85, 0, 0],
        UpperTorso: [14, 6 * S(w), 0], Head: [-8, -5 * S(w), 0],
      },
      root: { pos: [0, 0.1 + Math.abs(S(w)) * 0.35, 0], rot: [6, 0, 0] },
    };
  },
  jog: (u) => ACTIONS.run(u, { speed: 0.7 }),
  sad: (u) => ({ pose: merge(STAND, { Head: [28, S(u * 0.5) * 3, 0], UpperTorso: [12, 0, 0], LeftUpperArm: [-4, 0, 3], RightUpperArm: [-4, 0, -3], LeftLowerArm: [-12, 0, 0], RightLowerArm: [-12, 0, 0] }) }),
  cry: (u) => ({
    pose: merge(STAND, {
      LeftUpperArm: [-58, 0, -26], RightUpperArm: [-58, 0, 26], LeftLowerArm: [-122, 0, 0], RightLowerArm: [-122, 0, 0],
      Head: [24, 0, 0], UpperTorso: [16 + S(u * 15) * 2.5, 0, 0],
    }),
    root: { pos: [0, Math.abs(S(u * 7.5)) * 0.03, 0] },
  }),
  sitcry: (u) => ({ pose: merge(SIT, { LeftUpperArm: [-70, 0, -24], RightUpperArm: [-70, 0, 24], LeftLowerArm: [-120, 0, 0], RightLowerArm: [-120, 0, 0], Head: [28, 0, 0], UpperTorso: [22 + S(u * 15) * 2.5, 0, 0] }), root: SIT_ROOT }),
  cheer: (u) => {
    const b = Math.abs(S(u * 6));
    return { pose: { LeftUpperArm: [-10, 0, 150 + b * 10], RightUpperArm: [-10, 0, -150 - b * 10], LeftLowerArm: [0, 0, 12], RightLowerArm: [0, 0, -12], Head: [-14, 0, 0], LeftUpperLeg: [-b * 10, 0, 0], RightUpperLeg: [-b * 10, 0, 0], LeftLowerLeg: [b * 20, 0, 0], RightLowerLeg: [b * 20, 0, 0] }, root: { pos: [0, b * 0.5, 0] } };
  },
  victory: (u) => { // one fist pumping
    const p = Math.abs(S(u * 5));
    return { pose: merge(STAND, { RightUpperArm: [-10, 0, -150 - p * 20], RightLowerArm: [0, 0, -20 - p * 20], LeftUpperArm: [-10, 0, 20], LeftLowerArm: [-40, 0, 0], Head: [-12, -10, 0] }), root: { pos: [0, p * 0.12, 0] } };
  },
  wave: (u) => ({ pose: merge(STAND, { RightUpperArm: [-15, 0, -140], RightLowerArm: [0, 0, -25 + S(u * 9) * 30], Head: [0, -6, -5] }) }),
  point: (u) => ({ pose: merge(STAND, { RightUpperArm: [-92, 0, -14], RightLowerArm: [0, 0, 0], LeftUpperArm: [0, 0, 14], LeftLowerArm: [-30, 0, 0], Head: [0, -8, 0], UpperTorso: [0, -8 + S(u * 4) * 2, 0] }) }),
  pointup: () => ({ pose: merge(STAND, { RightUpperArm: [-172, 0, -8], RightLowerArm: [0, 0, 0], Head: [-20, 0, 0] }) }),
  think: (u) => ({ pose: merge(STAND, { RightUpperArm: [-58, 0, 26], RightLowerArm: [-128, 0, 0], LeftUpperArm: [-30, 0, -20], LeftLowerArm: [-80, 0, 0], Head: [-6, -12 + S(u * 1.5) * 5, 6] }) }),
  talk: (u) => {
    const a = S(u * 4.2), b = S(u * 3.1 + 1);
    return { pose: merge(STAND, { RightUpperArm: [-30 - a * 15, 0, -10], RightLowerArm: [-60 - a * 20, 0, 0], LeftUpperArm: [-20 - b * 12, 0, 12], LeftLowerArm: [-50 - b * 20, 0, 0], Head: [S(u * 5) * 4, S(u * 1.3) * 8, 0] }) };
  },
  shrug: (u) => ({ pose: merge(STAND, { LeftUpperArm: [-20, 0, 30], RightUpperArm: [-20, 0, -30], LeftLowerArm: [-70, 0, 0], RightLowerArm: [-70, 0, 0], Head: [0, 0, 10 * S(u * 2)] }) }),
  sit: (u) => ({ pose: merge(SIT, { Head: [S(u * 0.8) * 3, S(u * 0.5) * 6, 0] }), root: SIT_ROOT }),
  sitsad: () => ({ pose: merge(SIT, { Head: [30, 0, 0], UpperTorso: [14, 0, 0] }), root: SIT_ROOT }),
  sitfloor: (u) => ({ pose: { LeftUpperLeg: [-90, 0, -8], RightUpperLeg: [-90, 0, 8], LeftUpperArm: [-30, 0, 10], RightUpperArm: [-30, 0, -10], LeftLowerArm: [-30, 0, 0], RightLowerArm: [-30, 0, 0], Head: [10 + S(u) * 2, 0, 0], UpperTorso: [5, 0, 0] }, root: { pos: [0, -1.5, 0] } }),
  hugknees: () => ({ pose: { LeftUpperLeg: [-130, 0, -6], RightUpperLeg: [-130, 0, 6], LeftLowerLeg: [140, 0, 0], RightLowerLeg: [140, 0, 0], LeftUpperArm: [-60, 0, -20], RightUpperArm: [-60, 0, 20], LeftLowerArm: [-60, 0, 0], RightLowerArm: [-60, 0, 0], UpperTorso: [30, 0, 0], Head: [30, 0, 0] }, root: { pos: [0, -1.5, 0] } }),
  lie: (u) => ({ pose: { LeftUpperArm: [0, 0, 12], RightUpperArm: [0, 0, -12], Head: [-5, S(u * 0.5) * 3, 0] }, root: { pos: [0, 0.52, 0], rot: [-90, 0, 0] } }),
  sleep: () => ({ pose: { LeftUpperArm: [0, 0, 8], RightUpperArm: [0, 0, -8], Head: [0, 15, 0], LeftUpperLeg: [-20, 0, 0], LeftLowerLeg: [30, 0, 0] }, root: { pos: [0, 0.52, 0], rot: [-90, 0, 0] } }),
  prone: (u) => ({ pose: { Head: [-45, 0, 0], LeftUpperArm: [-20, 0, 15], RightUpperArm: [-20, 0, -15] }, root: { pos: [0, 0.55, 0], rot: [90, 0, 0] } }),
  paddle: (u) => {
    const w = u * PI2 * 1.3;
    return { pose: { Head: [-50, 0, 0], LeftUpperArm: [-95 + 75 * S(w), 0, 10], RightUpperArm: [-95 - 75 * S(w), 0, -10], LeftLowerArm: [-10, 0, 0], RightLowerArm: [-10, 0, 0], LeftUpperLeg: [0, 0, -4], RightUpperLeg: [0, 0, 4], LeftLowerLeg: [10 + 25 * pos(S(w * 2)), 0, 0], RightLowerLeg: [10 + 25 * pos(-S(w * 2)), 0, 0] }, root: { pos: [0, 0.62, 0], rot: [90, 0, 0] } };
  },
  paddle1: (u) => { // one arm (the right), kicking hard
    const w = u * PI2 * 1.5;
    return { pose: { Head: [-50, 0, 0], RightUpperArm: [-95 - 80 * S(w), 0, -10], RightLowerArm: [-10, 0, 0], LeftUpperArm: [0, 0, 8], LeftUpperLeg: [12 * S(w * 2.2), 0, -4], RightUpperLeg: [-12 * S(w * 2.2), 0, 4], LeftLowerLeg: [20 + 30 * pos(S(w * 2.2)), 0, 0], RightLowerLeg: [20 + 30 * pos(-S(w * 2.2)), 0, 0] }, root: { pos: [0, 0.62, 0], rot: [90, 0, 0] } };
  },
  surf: (u) => ({ pose: { LeftUpperLeg: [-32, 0, 18], RightUpperLeg: [-6, 0, -18], LeftLowerLeg: [52, 0, 0], RightLowerLeg: [38, 0, 0], LeftUpperArm: [-10, 0, 72 + S(u * 2) * 8], RightUpperArm: [-10, 0, -60 + S(u * 2) * 8], LeftLowerArm: [-10, 0, 0], RightLowerArm: [-10, 0, 0], UpperTorso: [16, 50, 0], Head: [0, 30, 0] }, root: { pos: [0, -0.35 + S(u * 2.2) * 0.1, 0], rot: [0, -50, S(u * 1.6) * 5] } }),
  kneel: (u) => ({ pose: { RightUpperLeg: [0, 0, 4], RightLowerLeg: [90, 0, 0], RightFoot: [-10, 0, 0], LeftUpperLeg: [-88, 0, -4], LeftLowerLeg: [88, 0, 0], LeftUpperArm: [-30, 0, 8], RightUpperArm: [-10, 0, -8], LeftLowerArm: [-50, 0, 0], Head: [10 + S(u) * 2, 0, 0] }, root: { pos: [0, -1.0, 0] } }),
  kneelsad: () => ({ pose: { RightUpperLeg: [0, 0, 4], RightLowerLeg: [90, 0, 0], LeftUpperLeg: [0, 0, -4], LeftLowerLeg: [90, 0, 0], LeftUpperArm: [-10, 0, 6], RightUpperArm: [-10, 0, -6], Head: [32, 0, 0], UpperTorso: [16, 0, 0] }, root: { pos: [0, -1.0, 0] } }),
  bow: (u, o = {}) => { const k = Math.min(1, u / 0.5); return { pose: merge(STAND, { UpperTorso: [48 * k, 0, 0], Head: [10 * k, 0, 0], LeftUpperArm: [-10 * k, 0, 6], RightUpperArm: [-40 * k, 0, 20 * k], RightLowerArm: [-90 * k, 0, 0] }) }; },
  dance: (u) => {
    const b = u * PI2 * 2, k = Math.abs(S(b));
    return { pose: { LeftUpperArm: [-40 - 30 * S(b), 0, 30], RightUpperArm: [-40 + 30 * S(b), 0, -30], LeftLowerArm: [-80, 0, 0], RightLowerArm: [-80, 0, 0], LeftUpperLeg: [-k * 25, 0, 0], RightUpperLeg: [-k * 25, 0, 0], LeftLowerLeg: [k * 45, 0, 0], RightLowerLeg: [k * 45, 0, 0], UpperTorso: [5, 12 * S(b / 2), 0], Head: [8 * k, -10 * S(b / 2), 0] }, root: { pos: [0, -k * 0.3, 0], rot: [0, 10 * S(b / 2), 0] } };
  },
  sing: (u) => ({ pose: merge(STAND, { Head: [-10 + S(u * 3) * 4, S(u) * 8, 0], RightUpperArm: [-72, 0, 12], RightLowerArm: [-95, 0, 0], LeftUpperArm: [-30 - S(u * 2) * 20, 0, 40], LeftLowerArm: [-20, 0, 0], UpperTorso: [-4, S(u * 1.5) * 8, 0] }), root: { pos: [0, 0, 0], rot: [0, 0, S(u * 3) * 3] } }),
  belt: (u) => ({ pose: merge(STAND, { Head: [-22, 0, 0], RightUpperArm: [-72, 0, 12], RightLowerArm: [-95, 0, 0], LeftUpperArm: [-20, 0, 110], LeftLowerArm: [0, 0, 20], UpperTorso: [-10, 0, 0], LeftUpperLeg: [-10, 0, -10], RightUpperLeg: [0, 0, 10] }), root: { pos: [0, S(u * 4) * 0.04, 0] } }),
  piano: (u) => {
    const a = S(u * 9), b = S(u * 9 + 2);
    return { pose: merge(SIT, { LeftUpperArm: [-55 + a * 5, 0, 8], RightUpperArm: [-55 + b * 5, 0, -8], LeftLowerArm: [-38, 0, 0], RightLowerArm: [-38, 0, 0], LeftHand: [10 + a * 10, 0, 0], RightHand: [10 + b * 10, 0, 0], Head: [-10, 0, S(u * 2.2) * 16], UpperTorso: [6, 0, S(u * 2.2) * 6] }), root: SIT_ROOT };
  },
  drive: (u) => ({ pose: merge(SIT, { LeftUpperArm: [-72, 0, 10], RightUpperArm: [-72, 0, -10], LeftLowerArm: [-24, 0, 0], RightLowerArm: [-24, 0, 0], Head: [0, S(u * 0.7) * 6, 0] }), root: SIT_ROOT }),
  write: (u) => ({ pose: merge(SIT, { RightUpperArm: [-52 + S(u * 7) * 3, 0, -4], RightLowerArm: [-50, 0, 0], RightHand: [0, 0, S(u * 11) * 12], LeftUpperArm: [-40, 0, 10], LeftLowerArm: [-60, 0, 0], Head: [24, 0, 0], UpperTorso: [14, 0, 0] }), root: SIT_ROOT }),
  standwrite: (u) => ({ pose: merge(STAND, { RightUpperArm: [-55, 0, 6], RightLowerArm: [-45, 0, 0], RightHand: [0, 0, S(u * 11) * 12], LeftUpperArm: [-50, 0, -6], LeftLowerArm: [-50, 0, 0], Head: [22, 0, 0], UpperTorso: [8, 0, 0] }) }),
  read: (u) => ({ pose: merge(STAND, { LeftUpperArm: [-48, 0, -12], RightUpperArm: [-48, 0, 12], LeftLowerArm: [-70, 0, 0], RightLowerArm: [-70, 0, 0], Head: [22, S(u * 0.8) * 5, 0] }) }),
  sitread: (u) => ({ pose: merge(SIT, { LeftUpperArm: [-48, 0, -12], RightUpperArm: [-48, 0, 12], LeftLowerArm: [-60, 0, 0], RightLowerArm: [-60, 0, 0], Head: [22, S(u * 0.8) * 5, 0] }), root: SIT_ROOT }),
  braille: (u) => ({ pose: merge(SIT, { LeftUpperArm: [-42, 0, -4], RightUpperArm: [-42, 0, 4], LeftLowerArm: [-48, 0, 0], RightLowerArm: [-48, 0, 0], LeftHand: [0, 0, S(u * 3) * 10], RightHand: [0, 0, S(u * 3 + 1) * 10], Head: [-14, S(u * 0.6) * 10, 0] }), root: SIT_ROOT }),
  hold: (u) => ({ pose: merge(STAND, { LeftUpperArm: [-68, 0, -6], RightUpperArm: [-68, 0, 6], LeftLowerArm: [-34, 0, 0], RightLowerArm: [-34, 0, 0], Head: [10 + S(u) * 2, 0, 0] }) }),
  holdup: (u) => ({ pose: merge(STAND, { LeftUpperArm: [-10, 0, 165], RightUpperArm: [-10, 0, -165], LeftLowerArm: [0, 0, 25], RightLowerArm: [0, 0, -25], Head: [-16, 0, 0] }), root: { pos: [0, Math.abs(S(u * 3)) * 0.06, 0] } }),
  raise: (u) => ({ pose: merge(STAND, { RightUpperArm: [-172, 0, -6], RightLowerArm: [-6, 0, 0], LeftUpperArm: [0, 0, 18], LeftLowerArm: [-30, 0, 0], Head: [-18, -6, 0], UpperTorso: [-4, 0, 0] }), root: { pos: [0, Math.abs(S(u * 2.5)) * 0.05, 0] } }),
  show: (u) => ({ pose: merge(STAND, { RightUpperArm: [-80, 0, -4], RightLowerArm: [-30, 0, 0], LeftUpperArm: [-10, 0, 14], Head: [6, -10, 0] }) }), // holds something out to the camera
  cradle: (u) => ({ pose: merge(STAND, { LeftUpperArm: [-38, 0, -18], RightUpperArm: [-38, 0, 18], LeftLowerArm: [-92, 0, 0], RightLowerArm: [-92, 0, 0], Head: [28, 0, 0], UpperTorso: [6, S(u * 1.5) * 3, 0] }), root: { rot: [0, 0, S(u * 1.5) * 2] } }),
  facepalm: (u) => ({ pose: merge(STAND, { RightUpperArm: [-60, 0, 25], RightLowerArm: [-132, 0, 0], Head: [22, 0, 0], UpperTorso: [10, 0, 0] }) }),
  shock: (u) => ({ pose: merge(STAND, { LeftUpperArm: [-30, 0, 50], RightUpperArm: [-30, 0, -50], LeftLowerArm: [-60, 0, 0], RightLowerArm: [-60, 0, 0], Head: [-12, 0, 0], UpperTorso: [-8, 0, 0] }), root: { pos: [0, 0, -0.1 * Math.min(1, u * 4)] } }),
  angry: (u) => ({ pose: merge(STAND, { LeftUpperArm: [-10, 0, 22], RightUpperArm: [-10, 0, -22], LeftLowerArm: [-40, 0, 0], RightLowerArm: [-40, 0, 0], UpperTorso: [10, 0, 0], Head: [6, 0, 0] }), root: { pos: [0, Math.abs(S(u * 10)) * 0.04, 0] } }),
  laugh: (u) => ({ pose: merge(STAND, { RightUpperArm: [-40, 0, 20], RightLowerArm: [-80, 0, 0], LeftUpperArm: [-10, 0, 25], Head: [-22, 0, S(u * 12) * 3], UpperTorso: [-10 + S(u * 14) * 3, 0, 0] }) }),
  faces: (u) => ({ // rubber-face clowning
    pose: merge(STAND, { Head: [S(u * 7) * 14, S(u * 5) * 25, S(u * 9) * 18], LeftUpperArm: [-60 - S(u * 6) * 40, 0, 40], RightUpperArm: [-60 + S(u * 6) * 40, 0, -40], LeftLowerArm: [-60 + S(u * 8) * 30, 0, 0], RightLowerArm: [-60 - S(u * 8) * 30, 0, 0], UpperTorso: [0, S(u * 4) * 12, S(u * 6) * 6] }),
    root: { pos: [0, Math.abs(S(u * 6)) * 0.15, 0] },
  }),
  punch: (u, o = {}) => {
    const w = u * PI2 * (o.rate || 2.4), L = pos(S(w)), R = pos(-S(w));
    return {
      pose: merge(GUARD, {
        LeftUpperArm: [-62 - L * 28, 0, -22 + L * 18], LeftLowerArm: [-118 + L * 112, 0, 0],
        RightUpperArm: [-62 - R * 28, 0, 22 - R * 18], RightLowerArm: [-118 + R * 112, 0, 0],
        UpperTorso: [8, 20 - 30 * (L - R) * 0.5, 0],
      }),
      root: { pos: [0, -0.15 + Math.abs(S(w * 0.5)) * 0.08, 0] },
    };
  },
  guard: (u) => ({ pose: GUARD, root: { pos: [S(u * 5) * 0.1, -0.15 + Math.abs(S(u * 5)) * 0.1, 0] } }),
  uppercut: (u) => {
    const k = Math.min(1, u / 0.25);
    return { pose: merge(GUARD, { RightUpperArm: [-62 - 100 * k, 0, 22 - 10 * k], RightLowerArm: [-118 + 60 * k, 0, 0], UpperTorso: [8 - 18 * k, 20 - 40 * k, 0], RightUpperLeg: [8, 0, -6], LeftLowerLeg: [24 - 20 * k, 0, 0] }), root: { pos: [0, -0.15 + 0.3 * k, 0] } };
  },
  kick: (u) => {
    const k = Math.abs(S(u * PI2 * 0.9));
    return { pose: merge(GUARD, { RightUpperLeg: [-100 * k, 0, 0], RightLowerLeg: [10 * (1 - k), 0, 0], LeftLowerLeg: [20, 0, 0], UpperTorso: [-10 * k, 0, 0] }) };
  },
  kungfu: (u) => { // a little form: punches and kicks
    const ph = Math.floor(u / 0.45) % 4, k = Math.min(1, (u % 0.45) / 0.15);
    if (ph === 0) return ACTIONS.punch(0.1 + k * 0.1);
    if (ph === 1) return { pose: merge(GUARD, { LeftUpperLeg: [-95 * k, 0, 0], LeftLowerLeg: [10, 0, 0], UpperTorso: [-10 * k, 0, 0] }) };
    if (ph === 2) return ACTIONS.punch(0.3 + k * 0.1);
    return { pose: merge(GUARD, { RightUpperLeg: [-30 * k, 0, -80 * k], RightLowerLeg: [10, 0, 0], UpperTorso: [0, 0, 20 * k] }) };
  },
  hit: (u) => { // knocked back by a blow
    const k = Math.exp(-u * 4);
    return { pose: merge(STAND, { Head: [-30 * k, 20 * k, 0], UpperTorso: [-18 * k, 0, 0], LeftUpperArm: [-10, 0, 40 * k], RightUpperArm: [-10, 0, -40 * k] }), root: { pos: [0, 0, -0.6 * (1 - k)] } };
  },
  fall: (u, o = {}) => { // topples over backwards and lies there
    const k = Math.min(1, u / (o.t || 0.55)), e = k * k;
    return { pose: { LeftUpperArm: [-30 * k, 0, 60 * k], RightUpperArm: [-30 * k, 0, -60 * k], Head: [-10, 0, 0], LeftUpperLeg: [-20 * k, 0, 0] }, root: { pos: [0, 0.52 * e, -0.3 * e], rot: [-90 * e, 0, 0] } };
  },
  fallfwd: (u, o = {}) => {
    const k = Math.min(1, u / (o.t || 0.55)), e = k * k;
    return { pose: { LeftUpperArm: [-150 * k, 0, 20 * k], RightUpperArm: [-150 * k, 0, -20 * k], Head: [-40 * k, 0, 0] }, root: { pos: [0, 0.55 * e, 0.3 * e], rot: [90 * e, 0, 0] } };
  },
  stagger: (u) => ({ pose: merge(STAND, { Head: [10, 0, S(u * 5) * 15], UpperTorso: [8, 0, S(u * 4) * 10], LeftUpperArm: [-10, 0, 30 + S(u * 4) * 10], RightUpperArm: [-10, 0, -30 + S(u * 4) * 10], LeftUpperLeg: [-S(u * 4) * 15, 0, 0], RightUpperLeg: [S(u * 4) * 15, 0, 0] }), root: { rot: [0, 0, S(u * 4) * 6] } }),
  flip: (u, o = {}) => { // jumps and flips backwards (loops every `every` s)
    const T = o.every || 1.2, k = Math.min(1, (u % T) / 0.8);
    const h = Math.sin(k * Math.PI);
    return { pose: merge(STAND, { LeftUpperLeg: [-60 * h, 0, 0], RightUpperLeg: [-60 * h, 0, 0], LeftLowerLeg: [100 * h, 0, 0], RightLowerLeg: [100 * h, 0, 0], LeftUpperArm: [-100 * h, 0, 20], RightUpperArm: [-100 * h, 0, -20] }), root: { pos: [0, h * 3.0, 0], rot: [-360 * EASE(k), 0, 0], pivot: 2.6 } };
  },
  jump: (u) => {
    const k = (u * 1.6) % 1, h = Math.sin(k * Math.PI);
    return { pose: merge(STAND, { LeftUpperArm: [-10, 0, 40 + 100 * h], RightUpperArm: [-10, 0, -40 - 100 * h], LeftUpperLeg: [-30 * h, 0, 0], RightUpperLeg: [-30 * h, 0, 0], LeftLowerLeg: [60 * h, 0, 0], RightLowerLeg: [60 * h, 0, 0] }), root: { pos: [0, h * 1.6, 0] } };
  },
  hang: (u) => ({ pose: { LeftUpperArm: [-175, 0, 12], RightUpperArm: [-175, 0, -12], LeftUpperLeg: [-10 + S(u * 3) * 15, 0, 0], RightUpperLeg: [-10 - S(u * 3) * 15, 0, 0], LeftLowerLeg: [20, 0, 0], RightLowerLeg: [20, 0, 0], Head: [-20, 0, 0] }, root: { rot: [S(u * 1.5) * 5, 0, 0] } }),
  slide: (u) => ({ pose: { LeftUpperArm: [-160, 0, -4], RightUpperArm: [-150, 0, 4], LeftLowerArm: [-30, 0, 0], RightLowerArm: [-20, 0, 0], LeftUpperLeg: [-40, 0, -20], RightUpperLeg: [-30, 0, 20], LeftLowerLeg: [70, 0, 0], RightLowerLeg: [50, 0, 0], Head: [-10, 30, 0] } }),
  clap: (u) => { const k = Math.abs(S(u * 8)); return { pose: merge(STAND, { LeftUpperArm: [-62, 0, -4 + k * 22], RightUpperArm: [-62, 0, 4 - k * 22], LeftLowerArm: [-50, 0, 0], RightLowerArm: [-50, 0, 0], Head: [-6, 0, 0] }) }; },
  sitclap: (u) => { const k = Math.abs(S(u * 8)); return { pose: merge(SIT, { LeftUpperArm: [-62, 0, -4 + k * 22], RightUpperArm: [-62, 0, 4 - k * 22], LeftLowerArm: [-50, 0, 0], RightLowerArm: [-50, 0, 0] }), root: SIT_ROOT }; },
  mop: (u) => ({ pose: merge(STAND, { RightUpperArm: [-45, 0, 10], LeftUpperArm: [-30, 0, -14], RightLowerArm: [-40, 0, 0], LeftLowerArm: [-60, 0, 0], UpperTorso: [16, S(u * 3) * 25, 0], Head: [18, S(u * 3) * 10, 0] }) }),
  cook: (u) => ({ pose: merge(STAND, { RightUpperArm: [-60 + S(u * 6) * 8, C(u * 6) * 10, -8], RightLowerArm: [-50, 0, 0], LeftUpperArm: [-10, 0, 35], LeftLowerArm: [-90, 0, 0], Head: [18, 0, 0] }) }),
  pick: (u) => { // bending to pick from low plants
    const k = (S(u * 2.6) + 1) / 2;
    return { pose: { UpperTorso: [30 + 30 * k, 0, 0], Head: [10, 0, 0], RightUpperArm: [-50 - 40 * k, 0, -6], RightLowerArm: [-20, 0, 0], LeftUpperArm: [-30, 0, 10], LeftLowerArm: [-60, 0, 0], LeftUpperLeg: [-25 * k, 0, 0], RightUpperLeg: [-25 * k, 0, 0], LeftLowerLeg: [45 * k, 0, 0], RightLowerLeg: [45 * k, 0, 0] }, root: { pos: [0, -0.35 * k, 0] } };
  },
  hug: () => ({ pose: merge(STAND, { LeftUpperArm: [-80, 0, -30], RightUpperArm: [-80, 0, 30], LeftLowerArm: [-50, 0, 0], RightLowerArm: [-50, 0, 0], Head: [6, 0, 0] }) }),
  cower: (u) => ({ pose: { LeftUpperArm: [-130, 0, -30], RightUpperArm: [-130, 0, 30], LeftLowerArm: [-120, 0, 0], RightLowerArm: [-120, 0, 0], UpperTorso: [30, 0, 0], Head: [30, 0, 0], LeftUpperLeg: [-50, 0, 0], RightUpperLeg: [-50, 0, 0], LeftLowerLeg: [100, 0, 0], RightLowerLeg: [100, 0, 0] }, root: { pos: [0, -0.75 + S(u * 20) * 0.02, 0] } }),
  push: (u) => ({ pose: merge(STAND, { LeftUpperArm: [-85, 0, -6], RightUpperArm: [-85, 0, 6], LeftLowerArm: [-5, 0, 0], RightLowerArm: [-5, 0, 0], UpperTorso: [10, 0, 0] }) }),
  tiphat: () => ({ pose: HAT_TIP }),
  moonwalk: (u) => { const ph = (u * 2.4) % 2; return { pose: ph < 1 ? mw('Left', 'Right', ph, 6) : mw('Right', 'Left', ph - 1, -6) }; },
  salute: () => ({ pose: merge(STAND, { RightUpperArm: [-60, 0, -70], RightLowerArm: [-130, 0, 0], Head: [-4, 0, 0] }) }),
  flex: (u) => ({ pose: merge(STAND, { LeftUpperArm: [0, 0, 92], RightUpperArm: [0, 0, -92], LeftLowerArm: [0, 0, 95 + S(u * 6) * 8], RightLowerArm: [0, 0, -95 - S(u * 6) * 8], Head: [-8, 0, 0], UpperTorso: [-4, 0, 0] }) }),
  eyebrow: (u) => ({ pose: merge(STAND, { Head: [-6, -16, 10], LeftUpperArm: [-5, 0, 40], RightUpperArm: [-5, 0, -40], LeftLowerArm: [-80, 0, 0], RightLowerArm: [-80, 0, 0], LeftHand: [0, 0, 0] }) }), // hands on hips, head cocked
  hips: (u) => ({ pose: merge(STAND, { LeftUpperArm: [-5, 0, 40], RightUpperArm: [-5, 0, -40], LeftLowerArm: [-80, 0, 0], RightLowerArm: [-80, 0, 0], Head: [-4, S(u) * 6, 0] }) }),
  beg: () => ({ pose: merge(STAND, { RightUpperArm: [-60, 0, -4], RightLowerArm: [-20, 0, 0], RightHand: [0, 0, 0], Head: [8, 0, 0], UpperTorso: [6, 0, 0] }) }),
  handshake: (u) => ({ pose: merge(STAND, { RightUpperArm: [-55 + S(u * 9) * 6, 0, 6], RightLowerArm: [-30, 0, 0] }) }),
  present: () => ({ pose: merge(STAND, { LeftUpperArm: [-35, 0, 65], LeftLowerArm: [-10, 0, 0], RightUpperArm: [-10, 0, -20], Head: [0, 15, 0] }) }),
  carry: (u) => ({ pose: merge(STAND, { RightUpperArm: [0, 0, -12], RightLowerArm: [0, 0, 0] }) }),
  walkcarry: (u, o) => { const w = walkPose(u, o); w.pose.RightUpperArm = [0, 0, -12]; w.pose.RightLowerArm = [0, 0, 0]; return w; },
  drink: (u) => ({ pose: merge(STAND, { RightUpperArm: [-70, 0, 20], RightLowerArm: [-120 + S(u * 2) * 10, 0, 0], Head: [-20, 0, 0] }) }),
  limp: (u, o = {}) => { // walking with a stiff left leg (the brace)
    const w = walkPose(u, { speed: 0.7, amp: 0.8 });
    w.pose.LeftLowerLeg = [0, 0, 0];
    w.root.rot = [0, 0, S(u * PI2 * 1.7 * 0.7) * 6];
    return w;
  },
  stretch: (u) => ({ pose: merge(STAND, { LeftUpperArm: [-10, 0, 170], RightUpperArm: [-10, 0, -170], UpperTorso: [0, 0, S(u * 1.5) * 20], Head: [0, 0, S(u * 1.5) * 10] }) }),
  blocks: (u) => ({ pose: merge(GUARD, { LeftUpperLeg: [-30, 0, 20], RightUpperLeg: [-30, 0, -20], LeftLowerLeg: [70, 0, 0], RightLowerLeg: [70, 0, 0] }), root: { pos: [0, -0.55, 0] } }), // horse stance
  sleepsit: () => ({ pose: merge(SIT, { Head: [20, 0, 25], LeftUpperArm: [-20, 0, 6], RightUpperArm: [-20, 0, -6], LeftLowerArm: [-40, 0, 0], RightLowerArm: [-40, 0, 0] }), root: SIT_ROOT }),
  ovation: (u) => { const k = Math.abs(S(u * 8)); return { pose: merge(STAND, { LeftUpperArm: [-100, 0, -4 + k * 22], RightUpperArm: [-100, 0, 4 - k * 22], LeftLowerArm: [-30, 0, 0], RightLowerArm: [-30, 0, 0], Head: [-10, 0, 0] }), root: { pos: [0, k * 0.05, 0] } }; },
  shoveled: (u) => ({ pose: merge(STAND, { RightUpperArm: [-40, 0, 20], LeftUpperArm: [-40, 0, -20], RightLowerArm: [-70, 0, 0], LeftLowerArm: [-70, 0, 0], UpperTorso: [25 + S(u * 3) * 12, 0, 0] }) }),
  dodge: (u) => { // leaning way back, arms out (bullet time)
    const k = Math.min(1, u / 0.6), e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
    return { pose: { LeftUpperLeg: [-40 * e, 0, -12], RightUpperLeg: [-30 * e, 0, 12], LeftLowerLeg: [95 * e, 0, 0], RightLowerLeg: [80 * e, 0, 0], LeftFoot: [-30 * e, 0, 0], RightFoot: [-30 * e, 0, 0], UpperTorso: [-25 * e, 0, 0], Head: [-10 * e, 0, 0], LeftUpperArm: [-20, 0, 60 * e + Math.sin(u * 4) * 8], RightUpperArm: [-20, 0, -60 * e - Math.sin(u * 4 + 1) * 8], LeftLowerArm: [-20, 0, 0], RightLowerArm: [-20, 0, 0] }, root: { pos: [0, -0.7 * e, -0.3 * e], rot: [-24 * e, 0, 0] } };
  },
  holdpole: (u) => ({ pose: merge(STAND, { RightUpperArm: [-10, 0, -165], RightLowerArm: [0, 0, -10], Head: [0, S(u * 0.8) * 6, 0] }), root: { rot: [0, 0, S(u * 1.7) * 1.5] } }),
  limbs0: () => ({ pose: {} }),
};

function EASE(k) { return k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2; }

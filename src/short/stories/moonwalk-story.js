// "What if you were Michael Jackson?" — the narrated story version (about 17 s).
//
// Every move is placed relative to the voiceover lines in src/stories/moonwalk-story.json,
// so when the real voiceover arrives (scripts/sync-vo.mjs rewrites the line times),
// the animation follows it automatically. See the shot list at the bottom.
import * as THREE from 'three';
import STORY from '../../stories/moonwalk-story.json';
import {
  sample, LOOK, STAND, TUCK, HAT_TIP, HAT_ARM, mw, SPIN, TOE, BONES,
} from '../choreo.js';

const L = STORY.lines;
const s = L.map((l) => l.start);
const e = L.map((l) => l.end);
const D = STORY.duration;

// When a word is spoken: estimated from its position in the line (by characters).
function wordTime(i, word) {
  const text = L[i].text.replace(/\*/g, '');
  const at = text.toLowerCase().indexOf(word.toLowerCase());
  return s[i] + (e[i] - s[i]) * (Math.max(0, at) / text.length);
}

// ---------------------------------------------------------------- extra poses
const P = (o) => o;
const WAVE_A = P({ ...STAND, RightUpperArm: [-15, 0, -140], RightLowerArm: [0, 0, -25], RightHand: [0, 0, -10], Head: [0, -6, -5] });
const WAVE_B = P({ ...WAVE_A, RightLowerArm: [0, 0, 22], RightHand: [0, 0, 12] });
const SHRUG = P({
  LeftUpperArm: [-8, 0, 28], RightUpperArm: [-8, 0, -28], LeftLowerArm: [-75, 0, 0], RightLowerArm: [-75, 0, 0],
  LeftHand: [0, -40, 0], RightHand: [0, 40, 0], Head: [-4, 0, 14], UpperTorso: [-3, 0, 0],
});
const SHRUG_HOLD = P({ ...SHRUG, Head: [6, 0, 16], LeftUpperArm: [0, 0, 20], RightUpperArm: [0, 0, -20] });
const LOOK_UP = P({ ...STAND, Head: [-32, 0, 0], UpperTorso: [-8, 0, 0], LeftUpperArm: [0, 0, 18], RightUpperArm: [0, 0, -18] });
const LOOK_UP2 = P({ ...LOOK_UP, Head: [-24, 6, 4], LeftUpperArm: [-12, 0, 24], RightUpperArm: [-12, 0, -24] });
const REACH = P({ ...LOOK_UP, Head: [-12, 0, 0], RightUpperArm: [-95, 0, -6], RightLowerArm: [-12, 0, 0], UpperTorso: [4, 0, 0] });
const CATCH = P({
  RightUpperArm: [-62, 0, 14], RightLowerArm: [-62, 0, 0], LeftUpperArm: [-42, 0, -12], LeftLowerArm: [-78, 0, 0],
  Head: [22, 0, 0], UpperTorso: [6, 0, 0],
});
const ADMIRE = P({ ...CATCH, RightUpperArm: [-75, 0, 18], Head: [18, -10, 6], LeftUpperArm: [-35, 0, -8] });
const LEGEND = P({
  RightUpperArm: [-172, 0, -22], RightLowerArm: [-8, 0, 0], RightHand: [0, 0, 0],                 // glove to the sky
  LeftUpperArm: [-150, 0, 18], LeftLowerArm: [-62, 0, 0], LeftHand: [10, 0, 0],                   // other hand on the hat
  Head: [-8, -14, 0], UpperTorso: [-4, -6, 0], LowerTorso: [0, 0, -4],
  RightUpperLeg: [-16, 0, 10], RightLowerLeg: [38, 0, 0], RightFoot: [30, 0, 0], LeftUpperLeg: [0, 0, -4],
});
const LEGEND_HOLD = P({ ...LEGEND, Head: [-12, -18, 2], RightUpperArm: [-176, 0, -24] });

// ---------------------------------------------------------------- timeline
const swapT = wordTime(2, 'everything');          // the outfit changes on "everything changes"
const catchT = e[1] + 0.1;                         // glove lands in the hand at the end of line 2
const mwStart = s[3] + 0.3;
const mwEnd = e[3] + 0.25;
const halfSteps = Math.max(2, Math.floor((mwEnd - mwStart) / 0.4));
const step = (mwEnd - mwStart) / halfSteps;
const X = -2.1 * (mwEnd - mwStart);                // how far the moonwalk travels
const toeT = s[4] + 0.6;
const finaleT = s[5];

const BODY = [
  [0, LOOK],
  [s[0] + 0.45, WAVE_A, 'out'], [s[0] + 0.7, WAVE_B], [s[0] + 0.95, WAVE_A], [s[0] + 1.2, WAVE_B], [s[0] + 1.55, STAND, 'io'],
  [e[0] - 0.9, SHRUG, 'back'], [s[1], SHRUG_HOLD],
  [s[1] + 0.35, LOOK_UP, 'out'], [catchT - 0.55, LOOK_UP2], [catchT - 0.25, REACH, 'out'], [catchT + 0.1, CATCH, 'back'],
  [s[2] + 0.3, ADMIRE], [swapT - 0.3, ADMIRE],
  [swapT - 0.18, TUCK, 'out'], [swapT + 0.2, TUCK],
  [swapT + 0.38, HAT_TIP, 'back'], [mwStart - 0.15, HAT_TIP],
];
for (let k = 0; k <= halfSteps; k++) {
  const t = mwStart + k * step;
  const leftToe = k % 2 === 0;
  const [toe, flat] = leftToe ? ['Left', 'Right'] : ['Right', 'Left'];
  BODY.push([t, mw(toe, flat, 0, leftToe ? 6 : -6), k ? 'snap' : 'out']);
  if (k < halfSteps) BODY.push([t + step * 0.72, mw(toe, flat, 1, leftToe ? -6 : 6), 'lin']);
}
BODY.push(
  [s[4] + 0.1, SPIN, 'out'], [s[4] + 0.42, SPIN],
  [toeT, TOE, 'back'], [finaleT - 0.05, TOE],
  [finaleT + 0.3, LEGEND, 'back'], [D, LEGEND_HOLD, 'io'],
);

const CH = Object.fromEntries(BONES.filter((b) => b !== 'Root').map((b) => [b, BODY.map(([t, pose, ez]) => [t, pose[b] || [0, 0, 0], ez])]));

const ROOT_POS = [
  [0, [0, 0, 0]], [swapT - 0.22, [0, 0, 0]], [swapT, [0, 0.9, 0], 'out'], [swapT + 0.2, [0, 0, 0], 'in'],
  [swapT + 0.26, [0, -0.12, 0], 'out'], [swapT + 0.4, [0, 0, 0], 'out'],
  [mwStart, [0, -0.02, 0]], [mwEnd, [X, -0.02, 0], 'lin'],
  [s[4] + 0.1, [X, 0.05, 0], 'out'], [s[4] + 0.42, [X, 0.05, 0]], [toeT, [X, 0.52, 0], 'back'],
  [finaleT, [X, 0.52, 0]], [finaleT + 0.3, [X, 0, 0], 'out'], [D, [X, 0, 0]],
];
const ROOT_YAW = [
  [0, [0]], [swapT - 0.22, [0]], [swapT + 0.22, [720], 'io'], [mwStart - 0.15, [720]], [mwStart, [810], 'io'],
  [s[4], [810]], [s[4] + 0.45, [1495], 'io'], [finaleT, [1495]], [finaleT + 0.3, [1440], 'io'], [D, [1440]],
];
const CAM = [
  [0, [0, 5.4, 24, 0, 3.4, 0]],
  [e[0], [0, 4.6, 19.5, 0, 3.3, 0], 'io'],                       // slow push-in on the lonely noob
  [s[1] + 0.3, [0, 4.0, 18.5, 0, 5.6, 0], 'io'],                 // tilt up: something in the sky
  [catchT - 0.5, [0, 3.6, 17, 0, 6.0, 0], 'io'],
  [catchT + 0.15, [0.4, 4.0, 16.4, 0, 3.6, 0], 'out'],          // follow it down into the hand
  [swapT - 0.3, [0.3, 4.0, 15.8, 0, 3.6, 0], 'io'],
  [swapT + 0.3, [0.6, 4.0, 15.8, 0, 3.4, 0], 'snap'],
  [mwStart - 0.1, [1.0, 3.8, 16.2, 0, 3.3, 0], 'io'],
  [mwStart + 0.4, [8.6, 3.4, 14.4, -0.4, 3.2, 0], 'io'],          // 3/4 front for the moonwalk
  [mwEnd, [X + 8.4, 3.1, 14.0, X - 0.1, 3.2, 0], 'lin'],
  [toeT, [X + 6, 2.2, 14.8, X, 3.3, 0], 'io'],                  // low angle on the toe-stand
  [finaleT + 0.4, [X + 3.2, 3.4, 16.5, X, 3.9, 0], 'io'],
  [D, [X + 2.4, 3.8, 14.0, X, 4.0, 0], 'out'],                  // slow push-in on the legend
];

// ---------------------------------------------------------------- evaluation
const DEG = Math.PI / 180;
const _e = new THREE.Euler();
function applyPose(bones, t) {
  for (const [name, ch] of Object.entries(CH)) {
    const [x, y, z] = sample(ch, t);
    bones[name].quaternion.setFromEuler(_e.set(x * DEG, y * DEG, z * DEG));
  }
  const [px, py, pz] = sample(ROOT_POS, t);
  const bob = t > mwStart && t < mwEnd ? Math.abs(Math.sin((t - mwStart) * Math.PI / step)) * 0.05 : 0;
  const breathe = t < swapT - 0.3 ? Math.sin(t * 2.4) * 0.02 : 0;
  bones.Root.position.set(px, py + bob + breathe, pz);
  bones.Root.quaternion.setFromEuler(_e.set(0, sample(ROOT_YAW, t)[0] * DEG, 0));
}

const LANDS = [swapT + 0.26, toeT, finaleT + 0.3];
function cameraAt(camera, t) {
  const [x, y, z, tx, ty, tz] = sample(CAM, t);
  let shake = 0;
  for (const t0 of LANDS) if (t > t0 && t < t0 + 0.35) shake += Math.exp(-(t - t0) * 14) * 0.12;
  camera.position.set(x + Math.sin(t * 91) * shake, y + Math.sin(t * 77 + 1) * shake, z);
  camera.lookAt(tx, ty, tz);
}

const ramp = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));

export const MOONWALK_STORY = {
  id: 'moonwalk-story',
  title: STORY.title,
  duration: D,
  applyPose,
  cameraAt,
  swapT,
  fx: {
    burst: swapT,
    flash: [swapT - 0.05, swapT + 0.16],
    land: LANDS,
    glint: finaleT + 0.45,
    confetti: finaleT,
  },
  // Lights: one lonely spotlight until the outfit change, then the whole stage comes alive.
  stage: (t) => 0.1 + 0.9 * ramp(t, swapT - 0.05, swapT + 0.15),
  // Crowd: dead silent, then curious, then losing it on line 5.
  hype: (t) => (t < swapT ? 0 : t < mwStart ? 0.25 : t < s[4] ? 0.25 + 0.4 * ramp(t, mwStart, mwEnd) : 0.65 + 0.35 * ramp(t, s[4], s[4] + 0.4)),
  // The glove falls from the sky into the right hand, then goes on during the spin.
  glove: (t, hand) => {
    const t0 = s[1] + 0.15;
    if (t < t0 || t > swapT - 0.18) return null;
    if (t < catchT) {
      const u = (t - t0) / (catchT - t0);
      const k = 1 - (1 - u) ** 2.2;
      return {
        pos: [hand.x + Math.sin(u * 7) * 0.6 * (1 - u), 15 + (hand.y + 0.35 - 15) * k, hand.z + 0.4 * (1 - u)],
        spin: t * 3.5,
      };
    }
    return { pos: [hand.x, hand.y + 0.1, hand.z + 0.1], spin: 0.6 };
  },
};

/* Shot list (follows the voiceover):
   1  "You're just a noob at a talent show... and nobody's clapping."
      Dark stage, one spotlight, silent crowd. Wide shot slowly pushing in. Awkward wave, then a shrug.
   2  "Then a glove falls out of the sky."
      Camera tilts up; a glowing glove spins down from the dark into the noob's hand.
   3  "You put it on... and everything changes."
      Admires it, then on "everything": spin, sparkle burst, flash, outfit change, the stage lights explode on,
      landing on the hat-touch with an impact ring.
   4  "Your feet start gliding backwards. You don't even know how."
      Three-quarter shot; moonwalk across the light-up floor while phones go up in the crowd.
   5  "The whole server loses it."
      Spin into the toe-stand; crowd jumping, arms up. Low angle.
   6  "Welcome to legend status."
      Glove to the sky, other hand on the hat, confetti, glint, slow push-in.
*/

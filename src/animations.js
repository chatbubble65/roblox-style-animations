// Keyframe animations for the blocky avatar, authored in Three.js.
//
// Bone conventions (set by blender/build_character.py):
//   rest rotation of every bone is identity, the avatar faces +Z.
//   limb rotation.x < 0  -> swing forward   (x > 0 -> backward)
//   LeftArm  rotation.z > 0 -> raise sideways; RightArm uses z < 0
//   Root.position animates the whole body (bobbing, jumping).
//
// To add an animation: write a function returning a THREE.AnimationClip
// using rot()/pos() below and add it to CLIPS.
import * as THREE from 'three';

const D = Math.PI / 180;

// rot('LeftArm', [0, .5, 1], [[-40,0,0], [40,0,0], [-40,0,0]]) — Euler degrees (XYZ)
export function rot(bone, times, eulersDeg) {
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const values = eulersDeg.flatMap(([x, y, z]) => q.setFromEuler(e.set(x * D, y * D, z * D)).toArray());
  return new THREE.QuaternionKeyframeTrack(`${bone}.quaternion`, times, values);
}

// pos('Root', [0, .5], [[0,0,0], [0,1,0]]) — offsets in metres from the rest pose
export function pos(bone, times, xyz, interpolation) {
  return new THREE.VectorKeyframeTrack(`${bone}.position`, times, xyz.flat(), interpolation);
}

// Evenly spaced times for n keys over a duration.
const ts = (n, dur) => Array.from({ length: n }, (_, i) => (i * dur) / (n - 1));

function idle() {
  const d = 3, t = ts(3, d);
  return new THREE.AnimationClip('Idle', d, [
    rot('Torso', t, [[0, 0, 0], [2, 0, 0], [0, 0, 0]]),
    rot('Head', t, [[0, -4, 0], [-3, 4, 0], [0, -4, 0]]),
    rot('LeftArm', t, [[0, 0, 3], [-3, 0, 6], [0, 0, 3]]),
    rot('RightArm', t, [[0, 0, -3], [-3, 0, -6], [0, 0, -3]]),
    pos('Root', t, [[0, 0, 0], [0, -0.04, 0], [0, 0, 0]]),
  ]);
}

function walk() {
  const d = 1, t = ts(5, d), a = 35;
  const swing = (s) => [[s * a, 0, 0], [0, 0, 0], [-s * a, 0, 0], [0, 0, 0], [s * a, 0, 0]];
  return new THREE.AnimationClip('Walk', d, [
    rot('LeftLeg', t, swing(-1)),
    rot('RightLeg', t, swing(1)),
    rot('LeftArm', t, swing(1)),
    rot('RightArm', t, swing(-1)),
    rot('Torso', t, [[0, 6, 0], [0, 0, 0], [0, -6, 0], [0, 0, 0], [0, 6, 0]]),
    pos('Root', t, [[0, 0, 0], [0, 0.1, 0], [0, 0, 0], [0, 0.1, 0], [0, 0, 0]]),
  ]);
}

function run() {
  const d = 0.6, t = ts(5, d), a = 65;
  const swing = (s) => [[s * a, 0, 0], [0, 0, 0], [-s * a, 0, 0], [0, 0, 0], [s * a, 0, 0]];
  return new THREE.AnimationClip('Run', d, [
    rot('LeftLeg', t, swing(-1)),
    rot('RightLeg', t, swing(1)),
    rot('LeftArm', t, swing(1).map(([x]) => [x, 0, 8])),
    rot('RightArm', t, swing(-1).map(([x]) => [x, 0, -8])),
    rot('Torso', t, [[-10, 10, 0], [-10, 0, 0], [-10, -10, 0], [-10, 0, 0], [-10, 10, 0]]),
    pos('Root', t, [[0, 0, 0], [0, 0.25, 0], [0, 0, 0], [0, 0.25, 0], [0, 0, 0]]),
  ]);
}

function jump() {
  const t = [0, 0.25, 0.45, 0.7, 0.95, 1.15, 1.4];
  return new THREE.AnimationClip('Jump', 1.4, [
    pos('Root', t, [[0, 0, 0], [0, -0.3, 0], [0, 1.0, 0], [0, 1.4, 0], [0, 0.8, 0], [0, -0.3, 0], [0, 0, 0]]),
    rot('LeftArm', t, [[0, 0, 5], [20, 0, 10], [-160, 0, 15], [-170, 0, 20], [-120, 0, 15], [10, 0, 10], [0, 0, 5]]),
    rot('RightArm', t, [[0, 0, -5], [20, 0, -10], [-160, 0, -15], [-170, 0, -20], [-120, 0, -15], [10, 0, -10], [0, 0, -5]]),
    rot('LeftLeg', t, [[0, 0, 0], [-25, 0, 0], [10, 0, 0], [-30, 0, 0], [-15, 0, 0], [-25, 0, 0], [0, 0, 0]]),
    rot('RightLeg', t, [[0, 0, 0], [-25, 0, 0], [10, 0, 0], [20, 0, 0], [5, 0, 0], [-25, 0, 0], [0, 0, 0]]),
    rot('Torso', t, [[0, 0, 0], [12, 0, 0], [-5, 0, 0], [0, 0, 0], [0, 0, 0], [12, 0, 0], [0, 0, 0]]),
  ]);
}

function wave() {
  const d = 2, t = ts(9, d);
  // Raise the right arm overhead and rock it side to side.
  const arm = [[0, 0, -3], [-10, 0, -150], [-10, 0, -125], [-10, 0, -155], [-10, 0, -125],
    [-10, 0, -155], [-10, 0, -125], [-10, 0, -150], [0, 0, -3]];
  return new THREE.AnimationClip('Wave', d, [
    rot('RightArm', t, arm),
    rot('Head', t, [[0, 0, 0], [0, -10, 6], [0, -10, 6], [0, -10, 6], [0, -10, 6], [0, -10, 6], [0, -10, 6], [0, -10, 6], [0, 0, 0]]),
    rot('Torso', t, [[0, 0, 0], [0, 0, 3], [0, 0, 3], [0, 0, 3], [0, 0, 3], [0, 0, 3], [0, 0, 3], [0, 0, 3], [0, 0, 0]]),
  ]);
}

function dance() {
  const d = 2, t = ts(9, d);
  const alt = (a, b) => t.map((_, i) => (i % 2 ? b : a));
  return new THREE.AnimationClip('Dance', d, [
    rot('LeftArm', t, alt([-20, 0, 150], [-20, 0, 40])),
    rot('RightArm', t, alt([-20, 0, -40], [-20, 0, -150])),
    rot('Torso', t, alt([0, 15, 0], [0, -15, 0])),
    rot('Head', t, alt([0, 0, 10], [0, 0, -10])),
    rot('LeftLeg', t, alt([0, 0, 0], [-30, 0, 8])),
    rot('RightLeg', t, alt([-30, 0, -8], [0, 0, 0])),
    pos('Root', t, alt([0, 0, 0], [0, 0.2, 0])),
  ]);
}

export const CLIPS = [idle, walk, run, jump, wave, dance].map((f) => f());

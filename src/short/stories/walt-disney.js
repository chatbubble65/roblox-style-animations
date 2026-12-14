// "The life of Walt Disney" — bankrupt, his best character taken, then an empire.
// No studio characters, logos or the real park castle: sketches are pencil lines, the mouse is a plain toy-style mouse.
import STORY from '../../stories/walt-disney.json';
import { bio } from '../bio/story.js';

const HAIR = '#3a2414';
const looks = {
  walt: { shirt: '#f4f4f0', pants: '#5a4a3a', acc: [`hair:slick:${HAIR}`, `mustache:${HAIR}`, 'jacket::#6a5a4a', 'tie:#7a2a2a'] },
  suit: { shirt: '#f4f4f0', pants: '#2a2a33', acc: [`hair:slick:${HAIR}`, `mustache:${HAIR}`, 'jacket::#2a2a44', 'tie:#2d5bd6'] },
  tux: { shirt: '#f4f4f0', pants: '#111114', acc: [`hair:slick:${HAIR}`, `mustache:${HAIR}`, 'jacket::#111114', 'bowtie:#111114'] },
  young: { shirt: '#f4f4f0', pants: '#5a4a3a', acc: [`hair:slick:${HAIR}`, 'vest:#5a4a3a', 'tie:#7a2a2a'], scale: 0.95 },
  kid: { shirt: '#c0392b', pants: '#3a4a6a', acc: [`hair:part:${HAIR}`, 'hat:cap:#5a4a3a'], scale: 0.58 },
  soldier: { shirt: '#6a6a3a', pants: '#5a5a3a', acc: [`hair:short:${HAIR}`, 'hat:helmet:#5a5a3a'], scale: 0.9 },
  boss: { shirt: '#f4f4f0', pants: '#111114', acc: ['hair:slick:#8a8a8a', 'jacket::#111114', 'tie:#111114', 'glasses'] },
  anim1: { shirt: '#e8e2d2', pants: '#3a3a44', acc: ['hair:short:#5a3a20', 'vest:#4a4a5a'] },
  anim2: { shirt: '#c8d8e8', pants: '#3a3a44', acc: ['hair:part:#2a1a10', 'glasses'] },
  critic: { shirt: '#f4f4f0', pants: '#2a2a33', acc: ['hair:slick:#2a1a10', 'jacket::#3a3a44', 'hat:fedora:#3a3a44'] },
};
const SKETCH = ['sketch', {}, { s: 0.5 }];

export const WALT_DISNEY = bio(STORY, {
  looks,
  scenes: [
    // 1. hook: bankrupt, lost his best character ... then built an empire
    [
      { set: 'room', setOpts: { kind: 'office' }, mood: 'indoor', music: 'sad', cam: { at: [0, 2.4, 0], dist: 15, yaw: 15, pitch: 6, move: 'push', amt: 0.2 },
        actors: [{ look: 'young', do: [[0, 'sitsad'], ['@lost', 'facepalm']], face: 'sad', at: [0, 0, 1] }],
        props: [{ name: 'paper', opts: { head: 'BANKRUPT', sub: '' }, at: [1.8, 0.1, 2], rot: [-90, 0, 20], s: 0.7 }], sfx: [['@bankrupt', 'slam', 0.6]] },
      { from: '@empire-0.3', set: 'themepark', mood: 'sunset', music: 'triumph', cam: { at: [0, 4, 0], dist: 20, yaw: 0, pitch: 4, move: 'rise', amt: 10 },
        actors: [{ look: 'suit', do: 'present', face: 'grin', at: [0, 0, 4] }], fx: [{ type: 'fireworks', at: '@empire' }] },
    ],
    // 2. 1906: a farm in Missouri, drawing the animals
    { set: 'farm', setOpts: { animals: true, barn: true }, mood: 'day', music: 'hope', cam: { at: [0, 2.2, 0], dist: 15, yaw: 20, pitch: 6, move: 'push', amt: 0.2 },
      actors: [{ look: 'kid', do: 'standwrite', face: [[0, 'flat'], ['@drawing', 'grin']], at: [-0.6, 0, 1.6], yaw: 30, hold: { L: ['sketch', {}, { pos: [0.2, -0.6, 0.4], rot: [-60, 0, 0], s: 0.45 }], R: ['pencil'] } }],
      props: [{ name: 'animal', opts: { kind: 'cow' }, at: [2.6, 0, -1.2], ry: -60 }], fx: [{ type: 'sparkle', at: '@animals' }] },
    // 3. 1918: lies about his age to drive an ambulance in France
    { set: 'warroad', mood: 'storm', music: 'tense', cam: { at: [0, 3, 0], dist: 21, yaw: 10, pitch: 6, move: 'push', amt: 0.18 },
      actors: [{ look: 'soldier', do: [[0, 'salute'], ['@ambulance-0.3', 'drive']], face: 'determined', at: [0, 0, 4] }],
      props: [{ name: 'car', opts: { van: true, color: '#e8e2d2', old: true, label: '+' }, at: [0, 0, -6], ry: 90 }], fx: [{ type: 'rain' }], sfx: [['@ambulance', 'engine', 0.5]] },
    // 4. 1923: his first studio goes bankrupt
    { set: 'room', setOpts: { kind: 'office' }, mood: 'indoor', music: 'sad', cam: { at: [0, 2.8, 0], dist: 15, yaw: -15, pitch: 6, move: 'crash', amt: 0.2 },
      actors: [{ look: 'young', do: [[0, 'read'], ['@bankrupt', 'shock']], face: [[0, 'flat'], ['@bankrupt', 'shock']], at: [0, 0, 1.2], hold: { R: ['paper', { head: 'BANKRUPT', sub: '' }, { s: 0.5 }] } }],
      props: [{ name: 'desk', at: [0, 0, -1] }], fx: [{ type: 'impact', at: '@bankrupt' }], sfx: [['@bankrupt', 'boom', 0.6]] },
    // 5. moves to Hollywood with forty dollars and a suitcase
    { set: 'road', setOpts: { kind: 'desert', speed: 0 }, mood: 'sunset', music: 'hope', cam: { at: [0, 2.6, 0], dist: 15, yaw: 40, pitch: 4, move: 'push', amt: 0.15 },
      actors: [{ look: 'young', do: [[0, 'walk'], ['@forty-0.3', 'show']], face: [[0, 'determined'], ['@forty', 'happy']], at: [-2.4, 0, 1], to: [0.6, 0, 1], move: [0, '@forty-0.3'], yaw: 90, hold: { R: ['bill', { text: '$40' }, { s: 0.6 }], L: ['suitcase', {}, { s: 0.7 }] } }],
      fx: [{ type: 'sparkle', at: '@forty' }] },
    // 6. 1928: the distributor takes his hit character and most of his animators
    { set: 'room', setOpts: { kind: 'office' }, mood: 'indoor', music: 'tense', cam: { at: [0, 2.8, 0], dist: 17, yaw: 0, pitch: 6, move: 'push', amt: 0.18 },
      actors: [
        { look: 'walt', do: [[0, 'talk'], ['@takes', 'shock'], ['@animators', 'sad']], face: [[0, 'happy'], ['@takes', 'shock']], at: [-2, 0, 1.2], yaw: 50 },
        { look: 'boss', do: 'holdup', face: 'grin', at: [1.6, 0, 0.4], yaw: -40, hold: { R: SKETCH } },
        { look: 'anim1', do: 'walk', face: 'flat', at: [-0.4, 0, -1], to: [3.6, 0, -1.4], move: ['@animators-0.6', 'end'], yaw: 100 },
        { look: 'anim2', do: 'walk', face: 'flat', at: [-1.4, 0, -2], to: [3, 0, -2.4], move: ['@animators-0.4', 'end'], yaw: 100 },
      ], sfx: [['@takes', 'slam', 0.6]] },
    // 7. on the train home ... he dreams up a mouse
    { set: 'train', setOpts: { kind: 'coach', night: false, speed: 20 }, mood: 'sunset', music: 'hope', cam: { at: [0.4, 3.4, 1], dist: 17, yaw: 10, pitch: 6, move: 'push', amt: 0.15 },
      actors: [{ look: 'walt', do: [[0, 'think'], ['@mouse-0.2', 'standwrite']], face: [[0, 'sad'], ['@mouse', 'grin']], at: [-0.4, 0, 1], hold: { R: ['pencil'], L: ['sketch', {}, { pos: [0.2, -0.6, 0.4], rot: [-60, 0, 0], s: 0.45 }] } }],
      props: [{ name: 'bulb', at: [-0.4, 6.4, 1], s: 1.3, show: ['@dreams'] }, { name: 'crate', opts: { color: '#6a4a2a' }, at: [1.5, 0, 2], s: 0.6 }, { name: 'mouse', at: [1.5, 1.2, 2], ry: -50, s: 2.2, show: ['@mouse'] }],
      fx: [{ type: 'sparkle', at: '@mouse' }], sfx: [['@dreams', 'ding', 0.6], ['@mouse', 'chime', 0.6]] },
    // 8. 1937: everyone calls his first feature a folly ... the biggest movie of its time
    [
      { set: 'room', setOpts: { kind: 'office' }, mood: 'indoor', music: 'tense', cam: { at: [0, 2.8, 0], dist: 16, yaw: -10, pitch: 6, move: 'push', amt: 0.15 },
        actors: [
          { look: 'walt', do: 'show', face: 'determined', at: [-1.2, 0, 1.2], yaw: 30, hold: { R: SKETCH } },
          { look: 'critic', do: 'laugh', face: 'grin', at: [1.8, 0, 0.6], yaw: -50 },
        ], sfx: [['@folly', 'laugh', 0.6]] },
      { from: '@biggest-0.4', set: 'stage', setOpts: { kind: 'theatre', crowd: true, hype: 1 }, mood: 'gold', music: 'triumph', cam: { at: [0, 3.4, 0], dist: 16, yaw: 10, move: 'push', amt: 0.2 },
        actors: [{ look: 'tux', do: 'bow', face: 'grin', at: [0, 0, 1] }],
        props: [{ name: 'screen', opts: { text: 'THE END', bg: '#f0eee8', fg: '#222' }, at: [0, 4, -6] }], fx: [{ type: 'confetti', at: '@biggest', palette: 'gold' }], sfx: [['@biggest', 'crowd', 0.8]] },
    ],
    // 9. 1955: he opens his theme park
    { set: 'themepark', mood: 'day', music: 'triumph', cam: { at: [0, 3.6, 0], dist: 18, yaw: -10, pitch: 4, move: 'pull', amt: 0.25 },
      actors: [{ look: 'suit', do: [[0, 'wave'], ['@opens', 'present']], face: 'grin', at: [0, 0, 4] }],
      fx: [{ type: 'fireworks', at: '@opens' }, { type: 'confetti', at: '@opens', palette: 'gold' }], sfx: [['@opens', 'crowd', 0.7]] },
    // 10. 22 Oscars ... more than anyone in history
    { set: 'stage', setOpts: { kind: 'awards', crowd: true, hype: 0.9 }, mood: 'gold', music: 'triumph', cam: { at: [0, 3.4, 0], dist: 16, yaw: 12, move: 'push', amt: 0.2 },
      actors: [{ look: 'tux', do: [[0, 'cheer'], ['@22-0.2', 'holdup']], face: 'grin', at: [0, 0, 0.6], hold: { R: ['trophy', { s: 0.6 }] } }],
      props: [{ name: 'table', opts: { w: 6, d: 1.6, cloth: '#8e1b2b' }, at: [0, 0, 2.4] },
        ...[-2.2, -1.4, -0.6, 0.2, 1, 1.8].map((x) => ({ name: 'trophy', opts: { s: 0.45 }, at: [x, 2.3, 2.4] }))],
      fx: [{ type: 'confetti', at: '@Oscars', palette: 'gold' }, { type: 'sparkle', at: '@history' }], sfx: [['@22', 'ding', 0.5], ['@Oscars', 'crowd', 0.6]] },
    // 11. the question
    { set: 'void', mood: 'stage', music: 'hope', cam: { at: [0, 3.6, 0], dist: 15, pitch: 2, move: 'push', amt: 0.25 },
      actors: [{ look: 'walt', do: [[0, 'think'], ['@Tell-0.2', 'point']], face: [[0, 'flat'], ['@Tell', 'happy']] }],
      fx: [{ type: 'sparkle', at: 0 }] },
  ],
});

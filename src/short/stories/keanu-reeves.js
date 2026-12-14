// "The life of Keanu Reeves" — one tragedy after another, and still the kindest man in Hollywood.
// Shots follow the narration in src/stories/keanu-reeves.json (see ../bio/story.js for the format).
import STORY from '../../stories/keanu-reeves.json';
import { bio } from '../bio/story.js';

const HAIR = '#1e140c';
const looks = {
  keanu: { shirt: '#22222a', pants: '#1c1c22', acc: [`hair:long:${HAIR}`, `beard:${HAIR}`, 'jacket::#141418'] },
  kid: { shirt: '#3a7bd5', pants: '#4a4a5a', acc: [`hair:mid:${HAIR}`], scale: 0.62 },
  teen: { shirt: '#8a3a3a', pants: '#3a4a6a', acc: [`hair:mid:${HAIR}`], scale: 0.86 },
  young: { shirt: '#3a3a44', pants: '#2a2a33', acc: [`hair:mid:${HAIR}`, 'jacket::#3a2a20'] },
  speed: { shirt: '#f2f2ee', pants: '#2a2a33', acc: [`hair:buzz:${HAIR}`, 'shoes:#111'] },
  neo: { shirt: '#0c0c0e', pants: '#0c0c0e', acc: [`hair:slick:#0c0c0c`, 'jacket:long:#08080a', 'shades', 'shoes:#050505'] },
  dad: { shirt: '#8a6a4a', pants: '#3a3a44', acc: ['hair:short:#2a1a10', 'mustache:#2a1a10'] },
  mom: { shirt: '#b8456a', pants: '#2a2a33', acc: ['hair:long:#c8a060', 'lashes', 'lipstick', 'skirt::#b8456a'] },
  lady: { shirt: '#7a6aa8', pants: '#3a3a44', acc: ['hair:bun:#d8d8d8', 'lashes', 'glasses:round:#333', 'skirt:long:#5a4a7a'] },
  rider: { shirt: '#4a7a5a', pants: '#2a3a4a', acc: ['hair:short:#3a2a1a', 'hat:cap:#1a3a6a'] },
  crew1: { shirt: '#1a1a1a', pants: '#3a3a44', acc: ['hair:short:#5a3a20', 'hat:cap:#c0392b'] },
  crew2: { shirt: '#5a6a3a', pants: '#2a2a33', acc: ['hair:ponytail:#2a1a10', 'lashes'] },
  crew3: { shirt: '#2d5bd6', pants: '#3a3a44', acc: ['hair:buzz:#1a1a1a', 'beard:#1a1a1a'] },
};

export const KEANU_REEVES = bio(STORY, {
  looks,
  scenes: [
    // 1. hook: alone in the rain ... then the kindest man in Hollywood
    [
      { set: 'void', mood: 'dark', music: 'sad', cam: { at: [0, 3.6, 0], dist: 16, pitch: 4, move: 'push', amt: 0.25 },
        actors: [{ look: 'keanu', do: 'sad', face: 'sad' }], fx: [{ type: 'rain' }, { type: 'motes' }], sfx: [[0, 'rain', 0.4]] },
      { from: '@kindest-0.25', set: 'redcarpet', mood: 'gold', music: 'hope', cam: { at: [0, 3.4, 0], dist: 17, yaw: -12, move: 'orbit', amt: 18 },
        actors: [{ look: 'keanu', do: [[0, 'wave']], face: 'happy', at: [0, 0, 2], yaw: 10 }],
        fx: [{ type: 'flashes', at: 0.1, rate: 1.4 }, { type: 'sparkle', at: 0.2 }] },
    ],
    // 2. 1964: Beirut, his dad walks out when he's three
    { set: 'room', setOpts: { kind: 'home' }, mood: 'indoor', music: 'sad', cam: { at: [1, 2.6, 0], dist: 20, yaw: 8, pitch: 6, move: 'push', amt: 0.12 },
      actors: [
        { look: 'kid', do: 'sad', face: [[0, 'flat'], ['@walks', 'sad']], at: [-1.2, 0, 2.5], yaw: 40 },
        { look: 'dad', do: [[0, 'stand'], ['@walks-0.3', 'walkcarry']], at: [2.2, 0, 0.5], to: [11, 0, -1], move: ['@walks-0.3', 'end+0.6'], yaw: [[0, -30], ['@walks-0.3', 95]], face: 'flat', hold: { R: ['suitcase'] } },
      ],
      props: [{ name: 'door', at: [10, 0, -6.5] }], fx: [{ type: 'motes', pos: [-2, 0, 1] }] },
    // 3. four high schools, dyslexia ... drops out to chase acting
    [
      { set: 'room', setOpts: { kind: 'classroom' }, mood: 'indoor', cam: { at: [0, 3, 1], dist: 17, yaw: 18, pitch: 8, move: 'orbit', amt: -10 },
        actors: [
          { look: 'teen', do: 'sitread', face: 'sad', at: [0, 0, 1.8], yaw: 0, hold: { L: ['book', { color: '#c0392b' }, { pos: [0.4, -0.45, 0.3], rot: [0, 0, 70] }] } },
          { look: { shirt: '#c8a03a', pants: '#3a3a44', acc: ['hair:short:#c8a060'], scale: 0.84 }, do: 'sitread', at: [-6, 0, 3], yaw: 0 },
          { look: { shirt: '#6a3a9a', pants: '#3a3a44', acc: ['hair:ponytail:#3a2a1a', 'lashes'], scale: 0.84 }, do: 'sitread', at: [6, 0, 3], yaw: 0 },
        ],
        props: [{ name: 'chalkboard', opts: { text: ['b d p q', 'd b q p ?'] }, at: [0, 7, -6.5] }] },
      { from: '@drops-0.2', set: 'stage', setOpts: { kind: 'theatre', crowd: true, hype: 0.25 }, mood: 'stage', music: 'hope', cam: { at: [0, 3.4, 0], dist: 18, pitch: 4, move: 'push', amt: 0.2 },
        actors: [{ look: 'teen', do: 'talk', face: 'happy', at: [0, 0, 1] }] },
    ],
    // 4. 1993: his best friend River dies at 23
    { set: 'park', setOpts: { grave: true, graveText: 'R.I.P.', ground: '#3a5a3a' }, mood: 'storm', music: 'sad', cam: { at: [0.4, 2.2, 0], dist: 15, yaw: 125, pitch: 16, move: 'push', amt: 0.18 }, moodOpts: { key: ['#c8d0e0', 650, [-6, 20, -8], 0.5] },
      actors: [{ look: 'young', do: 'kneelsad', face: 'cry', at: [0.6, 0, 0.8], yaw: 180 + 10 }],
      fx: [{ type: 'rain' }], sfx: [[0, 'rain', 0.45]] },
    // 5. 1994: Speed makes him a movie star
    { set: 'road', setOpts: { kind: 'city', speed: 30 }, mood: 'day', music: 'action', cam: { from: [11, 10, 20], look: [0, 8.4, 0], to: [8, 9.5, 16], lookTo: [0, 8.6, 0] },
      actors: [{ look: 'speed', do: 'surf', face: 'determined', at: [0, 6.2, 0], yaw: 0 }],
      props: [{ name: 'bus', opts: { color: '#e8b830' }, at: [0, 0, 0] }],
      fx: [{ type: 'impact', at: '@movie', actor: 0, y: 9 }, { type: 'sparkle', at: '@movie', pos: [0, 6, 0] }] },
    // 6. 1999: The Matrix makes him a legend
    { set: 'void', setOpts: { color: '#020a04', ring: '#06200c' }, mood: 'dark', moodOpts: { sky: ['#000400', '#021a08'], rim: ['#2aff6a', '#2aff6a', 400], key: ['#c8ffd8', 1200, [0, 20, 6], 0.38] }, beam: false, music: 'action',
      cam: { at: [0, 2.8, 0], dist: 17, yaw: -70, pitch: 4, move: 'orbit', amt: 100, ease: 'lin' },
      actors: [{ look: 'neo', do: [[0, 'stand'], [0.3, 'dodge']], face: 'determined' }],
      fx: [{ type: 'rain', color: '#3aff7a' }, { type: 'burst', at: '@legend', color: '#7aff9a', actor: 0, y: 3 }] },
    // 7. 1999: his baby daughter is stillborn
    { set: 'room', setOpts: { kind: 'hospital' }, mood: 'sad', music: 'sad', cam: { at: [1, 3.4, 0], dist: 17, yaw: 15, pitch: 4, move: 'push', amt: 0.2 },
      actors: [{ look: 'young', do: 'sad', face: 'cry', at: [3, 0, 0.5], yaw: -25 }],
      fx: [{ type: 'motes', pos: [3, 0, 0] }] },
    // 8. 2001: her mother Jennifer dies in a car crash
    { set: 'road', setOpts: { kind: 'night', speed: 26 }, mood: 'night', music: 'tense', cam: { from: [-10, 4, 30], look: [2, 2.6, 0], to: [-7, 3.4, 24], lookTo: [2, 2.6, 0] },
      props: [{ name: 'car', opts: { color: '#6a7a8a' }, at: [2, 0, 0] }],
      fx: [{ type: 'whiteflash', at: '@crash', amt: 0.9 }, { type: 'shake', at: '@crash', amt: 0.35 }, { type: 'fadeout', at: '@crash+0.15', dur: 0.4 }], sfx: [['@crash', 'crash', 0.7]] },
    // 9. instead of getting bitter, he got kind
    { set: 'park', setOpts: { ground: '#5a8f3a' }, mood: 'sunset', music: 'hope', cam: { at: [0, 3.8, 0], dist: 15, yaw: -25, pitch: 4, move: 'orbit', amt: 30 },
      actors: [{ look: 'keanu', do: [[0, 'sad'], ['@kind-0.4', 'idle']], face: [[0, 'sad'], ['@kind-0.3', 'happy']] }],
      fx: [{ type: 'sparkle', at: '@kind' }, { type: 'motes' }] },
    // 10. the subway seat, and sharing his Matrix money with the crew
    [
      { set: 'train', setOpts: { kind: 'subway', night: false }, mood: 'indoor', cam: { at: [0, 3.2, -1], dist: 17, yaw: 10, pitch: 4, move: 'push', amt: 0.12 },
        actors: [
          { look: 'keanu', do: [[0, 'holdpole']], face: 'happy', at: [1.6, 0, -0.5], yaw: -20 },
          { look: 'lady', do: 'sit', face: 'happy', at: [-1.8, 0.5, -3.2], yaw: 0 },
          { look: 'rider', do: 'sitread', at: [-8, 0.5, -3.2], yaw: 0 },
        ] },
      { from: '@reportedly-0.2', set: 'filmset', mood: 'indoor', music: 'happy', cam: { at: [0, 3, 0], dist: 20, yaw: 0, pitch: 6, move: 'push', amt: 0.15 },
        actors: [
          { look: 'keanu', do: 'show', face: 'happy', at: [0, 0, 0], yaw: 0, hold: { R: ['bill', { text: '$$$' }, { pos: [0, -0.5, 0.4], rot: [-90, 0, 0] }] } },
          { look: 'crew1', do: 'cheer', face: 'grin', at: [-3.5, 0, 1.5], yaw: 30, phase: 0.2 },
          { look: 'crew2', do: 'cheer', face: 'grin', at: [3.5, 0, 1.5], yaw: -30, phase: 0.5 },
          { look: 'crew3', do: 'clap', face: 'happy', at: [-6, 0, -1.5], yaw: 40 },
        ],
        fx: [{ type: 'confetti', at: 0.3, palette: 'money' }] },
    ],
    // 11. the question
    { set: 'void', mood: 'stage', music: 'hope', cam: { at: [0, 4, 0], dist: 13, pitch: 2, move: 'push', amt: 0.3 },
      actors: [{ look: 'keanu', do: [[0, 'point'], ['@Tell-0.2', 'shrug']], face: [[0, 'happy'], ['@Tell', 'grin']] }],
      fx: [{ type: 'sparkle', at: 0 }] },
  ],
});

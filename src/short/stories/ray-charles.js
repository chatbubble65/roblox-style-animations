// "The life of Ray Charles" — blind by seven, orphan at fifteen, the Genius.
import STORY from '../../stories/ray-charles.json';
import { bio } from '../bio/story.js';
import { seat } from './util.js';

const HAIR = '#1a1210';
const looks = {
  ray: { shirt: '#f4f4f0', pants: '#2a2a33', acc: [`hair:short:${HAIR}`, 'shades', 'jacket::#3a2a5a', 'bowtie:#111114'] },
  old: { shirt: '#f4f4f0', pants: '#2a2a33', acc: ['hair:short:#9a9a9a', 'shades', 'jacket::#6a1a2a', 'bowtie:#111114'] },
  kid: { shirt: '#e8c060', pants: '#5a4a3a', acc: [`hair:buzz:${HAIR}`], scale: 0.58 },
  blindkid: { shirt: '#e8c060', pants: '#5a4a3a', acc: [`hair:buzz:${HAIR}`, 'shades'], scale: 0.6 },
  teen: { shirt: '#6a7a9a', pants: '#3a3a44', acc: [`hair:short:${HAIR}`, 'shades', 'jacket::#4a3a2a'], scale: 0.88 },
  mom: { shirt: '#8a5aa8', pants: '#3a3a44', acc: ['hair:bun:#1a1210', 'lashes', 'apron::#e8e2d2'] },
  teacher: { shirt: '#f4f4f0', pants: '#3a3a44', acc: ['hair:bun:#7a7a7a', 'lashes', 'glasses'] },
};
const GRAND = (x, z, ry) => ({ name: 'piano', at: [x, 0, z], ry });

export const RAY_CHARLES = bio(STORY, {
  looks,
  scenes: [
    // 1. hook: blind by seven, orphan at fifteen ... genius of music
    { set: 'stage', setOpts: { kind: 'club', crowd: true, hype: 0.7 }, mood: 'stage', music: 'soul', cam: { at: [0, 3, 0], dist: 16, yaw: 25, pitch: 6, move: 'push', amt: 0.22 },
      actors: [{ look: 'ray', do: 'piano', face: [[0, 'flat'], ['@genius', 'grin']], ...seat(1.6, 0, -90) }],
      props: [GRAND(1.6, 0, -90)], fx: [{ type: 'sparkle', at: '@genius' }], sfx: [['@genius', 'chime', 0.6]] },
    // 2. 1935: watches his little brother drown; then his eyes start to fail
    [
      { set: 'farm', setOpts: { barn: true, sunset: true }, mood: 'sad', music: 'sad', cam: { at: [0, 2.2, 0], dist: 15, yaw: 10, pitch: 8, move: 'push', amt: 0.2 },
        actors: [{ look: 'kid', do: [[0, 'shock'], ['@drown', 'kneelsad']], face: [[0, 'shock'], ['@drown', 'cry']], at: [0, 0, 1.5] }],
        props: [{ name: 'bucket', at: [1.6, 0, 1] }], fx: [{ type: 'rain', at: '@drown' }], sfx: [['@drown', 'sad', 0.6]] },
      { from: '@eyes-0.3', set: 'room', setOpts: { kind: 'home' }, mood: 'indoor', cam: { at: [0, 2.2, 0], dist: 14, yaw: -10, pitch: 6, move: 'push', amt: 0.2 },
        actors: [{ look: 'kid', do: 'facepalm', face: 'sad', at: [0, 0, 1.5] }], fx: [{ type: 'fadeout', at: '@fail', dur: 1.2 }] },
    ],
    // 3. 1937: by seven, completely blind
    { set: 'void', setOpts: { color: '#06060a', ring: '#14141c' }, mood: 'dark', music: 'sad', cam: { at: [0, 2.2, 0], dist: 14, yaw: 0, pitch: 6, move: 'push', amt: 0.2 },
      actors: [{ look: 'blindkid', do: [[0, 'look'], ['@blind', 'hugknees']], face: 'sad', at: [0, 0, 1] }],
      fx: [{ type: 'fadein', at: 0, dur: 0.8 }, { type: 'motes' }], sfx: [['@blind', 'sad', 0.5]] },
    // 4. school for the blind: reads music in braille
    { set: 'room', setOpts: { kind: 'classroom' }, mood: 'warm', music: 'hope', cam: { at: [0, 2.4, 5.2], dist: 14, yaw: 15, pitch: 6, move: 'push', amt: 0.2 },
      actors: [
        { look: 'blindkid', do: 'braille', face: [[0, 'flat'], ['@braille', 'grin']], at: [-0.4, 0, 5.8], hold: { L: ['book', { color: '#8a3a2a' }] } },
        { look: 'teacher', do: 'nod', face: 'happy', at: [2.4, 0, 4.6], yaw: -40 },
      ],
      props: [{ name: 'chair', at: [-0.4, 0, 5.8] }], fx: [{ type: 'sparkle', at: '@braille' }] },
    // 5. 1945: mother dies; father already gone
    { set: 'park', setOpts: { grave: true, graveText: 'MOTHER' }, mood: 'sunset', music: 'sad', cam: { at: [0.9, 2.4, -2.2], dist: 17, yaw: -25, pitch: 8, move: 'push', amt: 0.15 },
      actors: [{ look: 'teen', do: 'kneelsad', face: 'cry', at: [2.3, 0, -1.8], yaw: -100 }], fx: [{ type: 'motes' }], sfx: [['@dies', 'sad', 0.5]] },
    // 6. a bus ticket to the farthest city: Seattle
    { set: 'street', setOpts: { kind: 'city' }, mood: 'day', music: 'hope', cam: { at: [0, 2.8, 0], dist: 16, yaw: -10, pitch: 6, move: 'push', amt: 0.2 },
      actors: [{ look: 'teen', do: [[0, 'stand'], ['@Seattle-0.4', 'holdup']], face: [[0, 'determined'], ['@Seattle', 'grin']], at: [-0.8, 0, 2], hold: { R: ['ticket', { text: 'SEATTLE' }, { s: 0.8 }], L: ['suitcase', {}, { s: 0.7 }] } }],
      props: [{ name: 'bus', at: [2.2, 0, -3], ry: 90 }], fx: [{ type: 'sparkle', at: '@Seattle' }], sfx: [['@ticket', 'engine', 0.4]] },
    // 7. 1954: gospel + blues = soul music
    { set: 'stage', setOpts: { kind: 'club', crowd: true, hype: 0.9 }, mood: 'stage', music: 'soul', cam: { at: [0, 3, 0], dist: 16, yaw: 20, pitch: 6, move: 'orbit', amt: 15 },
      actors: [{ look: 'ray', do: 'piano', face: 'grin', ...seat(1.6, 0, -90) }],
      props: [GRAND(1.6, 0, -90)], fx: [{ type: 'burst', at: '@soul', actor: 0, y: 4 }, { type: 'flashes', at: 0, rate: 1 }], sfx: [['@soul', 'cheer', 0.5]] },
    // 8. 1960: hits number one
    { set: 'stage', setOpts: { kind: 'concert', crowd: true, hype: 1 }, mood: 'gold', music: 'triumph', cam: { at: [0, 3.2, 0], dist: 16, yaw: -20, pitch: 6, move: 'push', amt: 0.2 },
      actors: [{ look: 'ray', do: [[0, 'piano'], ['@number-0.2', 'sing']], face: 'grin', ...seat(-1.6, 0, 90) }],
      props: [GRAND(-1.6, 0, 90)], fx: [{ type: 'confetti', at: '@number', palette: 'gold' }], sfx: [['@number', 'crowd', 0.7]] },
    // 9. they call him The Genius
    { set: 'void', setOpts: { color: '#2a1a08', ring: '#8a6a20' }, mood: 'gold', music: 'triumph', cam: { at: [0, 3.4, 0], dist: 15, yaw: 10, pitch: 4, move: 'crash', amt: 0.2 },
      actors: [{ look: 'ray', do: 'sing', face: 'grin' }], fx: [{ type: 'impact', at: '@Genius' }, { type: 'sparkle', at: '@Genius' }], sfx: [['@Genius', 'boom', 0.5]] },
    // 10. 2004: fifty years ... without ever seeing the keys
    { set: 'stage', setOpts: { kind: 'theatre', crowd: true, hype: 0.6 }, mood: 'stage', music: 'soul', cam: { at: [0, 3, 0], dist: 15, yaw: 25, pitch: 6, move: 'push', amt: 0.25 },
      actors: [{ look: 'old', do: 'piano', face: 'happy', ...seat(1.6, 0, -90) }],
      props: [GRAND(1.6, 0, -90)], fx: [{ type: 'sparkle', at: '@seeing' }, { type: 'motes' }] },
    // 11. the question
    { set: 'void', mood: 'stage', music: 'hope', cam: { at: [0, 3.6, 0], dist: 15, pitch: 2, move: 'push', amt: 0.25 },
      actors: [{ look: 'ray', do: [[0, 'sing'], ['@Tell-0.2', 'point']], face: [[0, 'grin'], ['@Tell', 'happy']] }],
      fx: [{ type: 'sparkle', at: 0 }] },
  ],
});

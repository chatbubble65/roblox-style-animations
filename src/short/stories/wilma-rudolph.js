// "The life of Wilma Rudolph" — polio and a leg brace, then the fastest woman in the world.
import STORY from '../../stories/wilma-rudolph.json';
import { bio } from '../bio/story.js';

const HAIR = '#1a1210';
const looks = {
  wilma: { shirt: '#f4f4f0', pants: '#2d5bd6', acc: [`hair:bun:${HAIR}`, 'lashes', 'shoes:#f4f4f0'] },
  braced: { shirt: '#e8b8c8', pants: '#5a6a8a', acc: [`hair:ponytail:${HAIR}`, 'lashes', 'brace'], scale: 0.88 },
  kid: { shirt: '#e8b8c8', pants: '#5a6a8a', acc: [`hair:ponytail:${HAIR}`, 'lashes', 'brace'], scale: 0.55 },
  kid12: { shirt: '#e8b8c8', pants: '#5a6a8a', acc: [`hair:ponytail:${HAIR}`, 'lashes', 'brace'], scale: 0.72 },
  free12: { shirt: '#e8b8c8', pants: '#5a6a8a', acc: [`hair:ponytail:${HAIR}`, 'lashes'], scale: 0.72 },
  teen: { shirt: '#f4f4f0', pants: '#2d5bd6', acc: [`hair:ponytail:${HAIR}`, 'lashes'], scale: 0.9 },
  champ: { shirt: '#f4f4f0', pants: '#2d5bd6', acc: [`hair:bun:${HAIR}`, 'lashes', 'medal:#e8b923'] },
  bronze: { shirt: '#f4f4f0', pants: '#2d5bd6', acc: [`hair:ponytail:${HAIR}`, 'lashes', 'medal:#c07a3a'], scale: 0.9 },
  coat: { shirt: '#c0392b', pants: '#2a2a33', acc: [`hair:bun:${HAIR}`, 'lashes', 'jacket::#c0392b'] },
  mom: { shirt: '#5a8a6a', pants: '#3a3a44', acc: ['hair:bun:#1a1210', 'lashes', 'apron::#e8e2d2'] },
  doctor: { shirt: '#f4f4f0', pants: '#6a8aa8', acc: ['hair:short:#7a7a7a', 'glasses'] },
  coach: { shirt: '#2d5bd6', pants: '#2a2a33', acc: ['hair:short:#3a2a1a', 'hat:cap:#c0392b'] },
  rival: { shirt: '#e8792a', pants: '#2a2a33', acc: ['hair:ponytail:#6a4a2a', 'lashes'] },
};
const sib = (shirt, hair, s, extra = []) => ({ shirt, pants: '#4a4a5a', acc: [`hair:${hair}:#1a1210`, ...extra], scale: s });

export const WILMA_RUDOLPH = bio(STORY, {
  looks,
  scenes: [
    // 1. hook: never walk again ... fastest woman in the world
    [
      { set: 'room', setOpts: { kind: 'hospital' }, mood: 'sad', music: 'sad', cam: { at: [0, 2.2, 0], dist: 14, yaw: 15, pitch: 6, move: 'push', amt: 0.2 },
        actors: [{ look: 'kid12', do: 'limp', face: 'sad', at: [-1.6, 0, 1.2], to: [1.2, 0, 1.2], yaw: 90 }], sfx: [['@never', 'sad', 0.5]] },
      { from: '@fastest-0.3', set: 'track', setOpts: { crowd: true, hype: 1 }, mood: 'day', music: 'triumph', cam: { at: [0, 2.8, 0], dist: 15, yaw: 60, pitch: 4, move: 'push', amt: 0.15 },
        actors: [{ look: 'wilma', do: 'run', face: 'determined', at: [0, 0, 1], yaw: 90 }], fx: [{ type: 'burst', at: '@woman', actor: 0, y: 3.4 }], sfx: [['@fastest', 'crowd', 0.7]] },
    ],
    // 2. 1940: tiny and sick, the twentieth of 22 kids
    { set: 'room', setOpts: { kind: 'home' }, mood: 'warm', music: 'hope', cam: { at: [0, 2.4, 0], dist: 17, yaw: 0, pitch: 8, move: 'pull', amt: 0.2 },
      actors: [
        { look: 'mom', do: 'cradle', face: 'happy', at: [0, 0, 1.4] },
        { look: sib('#c0392b', 'buzz', 0.62), do: 'wave', face: 'grin', at: [-2.2, 0, 2] },
        { look: sib('#2d9ad8', 'ponytail', 0.7, ['lashes']), do: 'clap', face: 'happy', at: [2.2, 0, 2] },
        { look: sib('#e8b923', 'short', 0.8), do: 'idle', face: 'happy', at: [-3, 0, 0], yaw: 20 },
        { look: sib('#3a8a4a', 'bun', 0.76, ['lashes']), do: 'wave', face: 'grin', at: [3, 0, 0], yaw: -20 },
        { look: sib('#8a3a8a', 'buzz', 0.5), do: 'jump', face: 'grin', at: [-1.2, 0, 3] },
        { look: sib('#e8792a', 'mid', 0.56, ['lashes']), do: 'clap', face: 'grin', at: [1.2, 0, 3] },
      ], fx: [{ type: 'sparkle', at: '@22' }] },
    // 3. 1944: polio twists her left leg; never walk again
    { set: 'room', setOpts: { kind: 'hospital' }, mood: 'hospital', music: 'sad', cam: { at: [0, 2.4, 0], dist: 15, yaw: 20, pitch: 10, move: 'push', amt: 0.2 },
      actors: [
        { look: 'kid', do: [[0, 'sit'], ['@never', 'sitcry']], face: [[0, 'sad'], ['@never', 'cry']], at: [-0.8, 1.4, 0.6], yaw: 20 },
        { look: 'doctor', do: [[0, 'think'], ['@Doctors', 'shrug']], face: 'sad', at: [1.8, 0, 1.2], yaw: -50 },
      ],
      props: [{ name: 'bed', opts: { hospital: true, color: '#f4f4f0' }, at: [-0.8, 0, 0] }], fx: [{ type: 'impact', at: '@polio' }], sfx: [['@polio', 'sad', 0.6]] },
    // 4. a heavy metal brace ... family massages her leg every day
    { set: 'room', setOpts: { kind: 'home' }, mood: 'warm', music: 'hope', cam: { at: [0, 2.2, 0.8], dist: 15, yaw: -25, pitch: 8, move: 'push', amt: 0.2 },
      actors: [
        { look: 'kid', do: 'sit', face: [[0, 'sad'], ['@family', 'happy']], at: [-0.6, 0, 0.8], yaw: 30 },
        { look: 'mom', do: 'kneel', face: 'happy', at: [1.1, 0, 0.6], yaw: -80 },
      ],
      props: [{ name: 'chair', at: [-0.6, 0, 0.8], ry: 30 }], fx: [{ type: 'sparkle', at: '@brace' }], sfx: [['@metal', 'slam', 0.4]] },
    // 5. 1952: at twelve she takes off the brace ... and runs
    [
      { set: 'park', setOpts: { houses: true }, mood: 'day', music: 'hope', cam: { at: [0, 2.2, 0], dist: 14, yaw: 0, pitch: 6, move: 'push', amt: 0.2 },
        actors: [{ look: 'kid12', do: [[0, 'stand'], ['@brace-0.6', 'kneel']], face: 'determined', at: [0, 0, 1.4] }], sfx: [['@brace', 'slam', 0.5]] },
      { from: '@runs-0.3', set: 'park', setOpts: { houses: true }, mood: 'day', music: 'triumph', cam: { at: [0, 2.4, 0], dist: 15, yaw: 50, pitch: 4, move: 'pan', amt: 2 },
        actors: [{ look: 'free12', do: 'run', face: 'grin', at: [-2, 0, 1], to: [2.4, 0, 1], yaw: 90 }], fx: [{ type: 'burst', at: '@runs', actor: 0, y: 3 }], sfx: [['@runs', 'whoosh', 0.6]] },
    ],
    // 6. a college coach spots her speed
    { set: 'track', setOpts: { crowd: false }, mood: 'day', music: 'hope', cam: { at: [0, 2.6, 0], dist: 16, yaw: 20, pitch: 6, move: 'push', amt: 0.15 },
      actors: [
        { look: 'teen', do: 'run', face: 'determined', at: [-3, 0, 2], to: [3, 0, 2], yaw: 90 },
        { look: 'coach', do: [[0, 'look'], ['@speed-0.3', 'shock']], face: [[0, 'flat'], ['@speed', 'shock']], at: [1.2, 0, -0.6], yaw: -20, hold: { R: ['paper', { head: 'TIME', sub: '' }, { s: 0.35 }] } },
      ], fx: [{ type: 'sparkle', at: '@speed' }] },
    // 7. 1956: at sixteen, an Olympic medal
    { set: 'track', setOpts: { crowd: true, hype: 0.8 }, mood: 'day', music: 'triumph', cam: { at: [0, 3, 0], dist: 15, yaw: -10, pitch: 4, move: 'push', amt: 0.22 },
      actors: [{ look: 'bronze', do: [[0, 'wave'], ['@medal-0.3', 'raise']], face: 'grin', at: [0, 1.0, 0.6] }],
      props: [{ name: 'crate', opts: { color: '#f4f4f0' }, at: [0, 0, 0.6], s: [1.4, 0.5, 1] }], fx: [{ type: 'sparkle', at: '@medal' }], sfx: [['@Olympic', 'crowd', 0.6]] },
    // 8. 1960: Rome, three gold medals
    [
      { set: 'track', setOpts: { crowd: true, hype: 1 }, mood: 'sunset', music: 'epic', cam: { at: [0, 2.8, 0], dist: 16, yaw: 70, pitch: 4, move: 'push', amt: 0.15 },
        actors: [
          { look: 'wilma', do: 'run', face: 'determined', at: [-2, 0, 1.4], to: [2.6, 0, 1.4], yaw: 90 },
          { look: 'rival', do: 'run', face: 'shock', at: [-3.6, 0, -1], to: [0.2, 0, -1], yaw: 90 },
        ], props: [{ name: 'tape', at: [2.2, 0, 1] }] },
      { from: '@three-0.3', set: 'track', setOpts: { crowd: true, hype: 1 }, mood: 'gold', cam: { at: [0, 3, 0], dist: 15, yaw: 10, move: 'orbit', amt: -20 },
        actors: [{ look: { ...looks.champ, acc: [...looks.champ.acc, 'medal:#e8b923', 'medal:#e8b923'] }, do: 'victory', face: 'grin', at: [0, 1.0, 0.6] }],
        props: [{ name: 'crate', opts: { color: '#f4f4f0' }, at: [0, 0, 0.6], s: [1.4, 0.5, 1] }], fx: [{ type: 'confetti', at: '@gold', palette: 'gold' }, { type: 'fireworks', at: '@medals' }],
        sfx: [['@three', 'ding', 0.5], ['@gold', 'ding', 0.5], ['@medals', 'ding', 0.5]] },
    ],
    // 9. the papers: the fastest woman in the world
    { set: 'street', setOpts: { kind: 'city' }, mood: 'day', music: 'triumph', cam: { at: [0, 2.8, 0], dist: 15, yaw: 0, pitch: 4, move: 'crash', amt: 0.25 },
      actors: [{ look: 'coat', do: 'holdup', face: 'grin', at: [0, 0, 1.5], hold: { R: ['paper', { head: 'FASTEST', sub: 'WOMAN IN THE WORLD' }, { s: 0.7 }] } }],
      fx: [{ type: 'impact', at: '@fastest' }, { type: 'flashes', at: 0, rate: 1.4 }], sfx: [['@fastest', 'shutter', 0.6]] },
    // 10. back home: a parade open to everyone
    { set: 'street', setOpts: { kind: 'city' }, mood: 'sunset', music: 'hope', cam: { at: [0, 2.8, 0], dist: 18, yaw: 10, pitch: 6, move: 'push', amt: 0.18 },
      actors: [
        { look: 'coat', do: 'wave', face: 'grin', at: [0, 0, 1.6], to: [0, 0, 2.6], yaw: 0 },
        { look: sib('#2d9ad8', 'short', 1), do: 'cheer', face: 'grin', at: [-2.8, 0, 0.8], yaw: 30 },
        { look: sib('#e8e2d2', 'curly', 1, ['lashes']), do: 'clap', face: 'happy', at: [2.8, 0, 0.8], yaw: -30 },
        { look: sib('#c0392b', 'buzz', 0.66), do: 'jump', face: 'grin', at: [-1.6, 0, -0.6] },
        { look: sib('#3a8a4a', 'ponytail', 0.7, ['lashes']), do: 'wave', face: 'grin', at: [1.6, 0, -0.6] },
      ],
      props: [{ name: 'balloon', opts: { color: '#e74c3c' }, at: [-3.2, 0, 0] }, { name: 'balloon', opts: { color: '#2d9ad8' }, at: [3.2, 0, -0.4] }],
      fx: [{ type: 'confetti', at: '@everyone', palette: 'gold' }] },
    // 11. the question
    { set: 'void', mood: 'stage', music: 'hope', cam: { at: [0, 3.6, 0], dist: 15, pitch: 2, move: 'push', amt: 0.25 },
      actors: [{ look: 'champ', do: [[0, 'wave'], ['@Tell-0.2', 'point']], face: [[0, 'grin'], ['@Tell', 'happy']] }],
      fx: [{ type: 'sparkle', at: 0 }] },
  ],
});

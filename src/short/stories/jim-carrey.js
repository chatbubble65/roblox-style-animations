// "The life of Jim Carrey" — from living in a van to the $10 million check.
import STORY from '../../stories/jim-carrey.json';
import { bio } from '../bio/story.js';

const HAIR = '#1e140c';
const looks = {
  jim: { shirt: '#2d5bd6', pants: '#2a2a33', acc: [`hair:part:${HAIR}`, 'jacket::#3a3a44'] },
  star: { shirt: '#f4f4f0', pants: '#111114', acc: [`hair:slick:${HAIR}`, 'jacket::#111114', 'tie:#c0392b'] },
  kid: { shirt: '#e8b830', pants: '#4a4a5a', acc: [`hair:part:${HAIR}`], scale: 0.62 },
  teen: { shirt: '#8a3a3a', pants: '#3a4a6a', acc: [`hair:part:${HAIR}`, 'apron::#6a7a8a'], scale: 0.86 },
  dad: { shirt: '#6a7a8a', pants: '#3a3a44', acc: ['hair:short:#4a3a2a', 'apron::#5a6a7a'] },
  mom: { shirt: '#b8456a', pants: '#2a2a33', acc: ['hair:mid:#6a4a2a', 'lashes', 'apron::#7a6a8a'] },
  heckler: { shirt: '#5a6a3a', pants: '#2a2a33', acc: ['hair:short:#3a2a1a', 'beard:#3a2a1a'] },
  crew1: { shirt: '#1a1a1a', pants: '#3a3a44', acc: ['hair:short:#5a3a20', 'hat:cap:#c0392b'] },
  crew2: { shirt: '#5a6a3a', pants: '#2a2a33', acc: ['hair:ponytail:#2a1a10', 'lashes'] },
};

export const JIM_CARREY = bio(STORY, {
  looks,
  scenes: [
    // 1. hook: living in a van ... twenty million a movie
    [
      { set: 'park', setOpts: { ground: '#4a6a3a' }, mood: 'night', music: 'sad', cam: { at: [0, 3, 0], dist: 22, yaw: 10, pitch: 6, move: 'push', amt: 0.2 },
        actors: [{ look: 'teen', do: 'sitsad', face: 'sad', at: [0, 0, 4], yaw: 0 }],
        props: [{ name: 'car', opts: { van: true, color: '#8a7a5a', old: true }, at: [0, 0, -7], ry: 90 }], fx: [{ type: 'motes' }] },
      { from: '@twenty-0.25', set: 'redcarpet', mood: 'gold', music: 'happy', cam: { at: [0, 3.4, 0], dist: 17, yaw: -12, move: 'orbit', amt: 18 },
        actors: [{ look: 'star', do: [[0, 'faces']], face: 'grin', at: [0, 0, 2], yaw: 10 }],
        fx: [{ type: 'flashes', at: 0.1, rate: 1.6 }, { type: 'confetti', at: '@million', palette: 'money' }] },
    ],
    // 2. 1962, Canada: faces in the mirror for hours
    { set: 'room', setOpts: { kind: 'bedroom' }, mood: 'warm', music: 'ragtime', cam: { at: [0, 2.4, 0], dist: 15, yaw: 20, pitch: 4, move: 'push', amt: 0.15 },
      actors: [{ look: 'kid', do: 'faces', face: [[0, 'grin'], ['@faces', 'shock'], ['@mirror', 'grin'], ['@hours', 'angry']], at: [1.2, 0, 1.5], yaw: -150 }],
      props: [{ name: 'frame', opts: { color: '#c0c0c8', pic: '#aac8e0' }, at: [0.8, 2.2, -3], s: 1.6 }] },
    // 3. dad loses his job; janitors; lives in a van
    [
      { set: 'room', setOpts: { kind: 'workhouse' }, mood: 'indoor', music: 'sad', cam: { at: [0, 3, 1], dist: 18, yaw: 0, pitch: 8, move: 'push', amt: 0.15 },
        actors: [
          { look: 'dad', do: 'mop', face: 'sad', at: [-2.2, 0, 2.5], yaw: 20, hold: { R: ['mop'] } },
          { look: 'mom', do: 'mop', face: 'sad', at: [0.2, 0, 2], yaw: -10, phase: 0.4, hold: { R: ['mop'] } },
          { look: 'teen', do: 'mop', face: 'flat', at: [2.4, 0, 3], yaw: -30, phase: 0.7, hold: { R: ['mop'] } },
        ],
        props: [{ name: 'bucket', at: [1.6, 0, 2] }] },
      { from: '@lives-0.2', set: 'park', setOpts: { ground: '#4a6a3a' }, mood: 'night', cam: { at: [0, 3, 0], dist: 22, yaw: -10, pitch: 6, move: 'push', amt: 0.15 },
        actors: [{ look: 'teen', do: 'sleepsit', face: 'sleep', at: [0, 0, 4], yaw: 0 }],
        props: [{ name: 'car', opts: { van: true, color: '#8a7a5a', old: true }, at: [0, 0, -7], ry: 90 }], fx: [{ type: 'motes' }] },
    ],
    // 4. quits school at 16 to work full-time
    { set: 'room', setOpts: { kind: 'workhouse' }, mood: 'indoor', music: 'sad', cam: { at: [0, 3, 3], dist: 17, yaw: 0, pitch: 6, move: 'push', amt: 0.1 },
      actors: [{ look: 'teen', do: 'walkcarry', face: 'determined', at: [-3.2, 0, 4], to: [3.2, 0, 4], move: [0, 'end+0.4'], yaw: 90, hold: { R: ['crate', { s: 0.5 }, { pos: [0.6, -0.6, 0.6] }] } }],
      props: [{ name: 'crate', at: [-3, 0, -3] }, { name: 'crate', at: [-1.6, 0, -3.4] }, { name: 'crate', at: [3, 0, -3] }] },
    // 5. his first comedy show? booed off stage
    { set: 'stage', setOpts: { kind: 'comedy', crowd: true, hype: 0.1 }, mood: 'stage', music: 'tense', cam: { at: [0, 3.4, 0], dist: 18, pitch: 4, move: 'push', amt: 0.18 },
      actors: [{ look: 'teen', do: [[0, 'talk'], ['@booed-0.2', 'cower']], face: [[0, 'happy'], ['@booed', 'shock']], at: [0, 0, 0.5] }],
      sfx: [['@booed', 'boo', 0.8]] },
    // 6. 1990: broke in L.A., writes himself a ten-million-dollar check
    { set: 'hill', mood: 'sunset', music: 'hope', cam: { at: [0, 3.4, 0], dist: 16, yaw: -15, pitch: 6, move: 'orbit', amt: 20 },
      actors: [{ look: 'jim', do: 'standwrite', face: [[0, 'sad'], ['@ten', 'determined']], at: [0, 0, 0], hold: { L: ['check', { text: ['$10,000,000'], to: 'JIM CARREY' }, { pos: [0.2, -0.6, 0.4], rot: [-60, 0, 0], s: 0.5 }], R: ['pencil'] } }],
      fx: [{ type: 'sparkle', at: '@ten' }, { type: 'motes' }] },
    // 7. 1994: everything explodes — three hit comedies in one year
    [
      { set: 'filmset', mood: 'day', music: 'happy', cam: { at: [0, 3.4, 0], dist: 16, yaw: 15, move: 'push', amt: 0.2 },
        actors: [{ look: 'jim', do: 'faces', face: 'grin', at: [0, 0, 1] }, { look: 'crew1', do: 'laugh', face: 'grin', at: [-4, 0, 1.5], yaw: 40 }],
        fx: [{ type: 'burst', at: '@Ace', actor: 0, y: 3 }], sfx: [['@Ace', 'laugh', 0.5]] },
      { from: '@Mask-0.4', set: 'void', setOpts: { color: '#0a3a14', ring: '#1a6a2a' }, mood: 'stage', music: 'happy', cam: { at: [0, 3.6, 0], dist: 15, yaw: -20, move: 'orbit', amt: 40 },
        actors: [{ look: { shirt: '#7a3ab8', pants: '#7a3ab8', acc: [`hair:slick:${HAIR}`, 'jacket::#5a2a8a'] }, do: 'dance', face: 'grin' }],
        fx: [{ type: 'burst', at: 0.1, color: '#7aff9a', actor: 0, y: 3 }] },
      { from: '@Dumb-0.3', set: 'road', setOpts: { kind: 'fields', speed: 18 }, mood: 'day', music: 'happy', cam: { at: [0, 3.2, 0], dist: 17, yaw: 30, pitch: 6, move: 'push', amt: 0.1 },
        actors: [{ look: 'jim', do: 'run', face: 'grin', at: [0, 0, 0], yaw: 180 }], fx: [{ type: 'burst', at: 0.2, actor: 0, y: 4 }] },
    ],
    // 8. and he gets paid ... ten million dollars
    { set: 'room', setOpts: { kind: 'office' }, mood: 'gold', music: 'triumph', cam: { at: [0, 3.6, 0], dist: 16, pitch: 4, move: 'push', amt: 0.25 },
      actors: [{ look: 'star', do: [[0, 'stand'], ['@ten-0.3', 'holdup']], face: [[0, 'flat'], ['@ten', 'shock']], hold: { R: ['check', { text: ['$10,000,000'], to: 'JIM CARREY' }, { pos: [0, 0, 0.3], s: 0.6 }] } }],
      fx: [{ type: 'confetti', at: '@ten', palette: 'money' }], sfx: [['@ten', 'cash', 0.7]] },
    // 9. 1996: twenty million a movie
    { set: 'redcarpet', mood: 'gold', music: 'triumph', cam: { at: [0, 3.4, 0], dist: 17, yaw: 12, move: 'orbit', amt: -20 },
      actors: [{ look: 'star', do: 'cheer', face: 'grin', at: [0, 0, 2] }],
      fx: [{ type: 'flashes', at: 0, rate: 2 }, { type: 'confetti', at: '@twenty', palette: 'gold' }] },
    // 10. that old check? in his dad's casket
    { set: 'void', mood: 'indoor', music: 'sad', cam: { at: [0, 2.2, 0], dist: 16, yaw: 160, pitch: 12, move: 'push', amt: 0.15 },
      actors: [{ look: 'star', do: [[0, 'stand'], ['@casket-1.3', 'kneelsad']], face: 'cry', at: [0, 0, 1.2], yaw: 180, hold: { R: ['check', { text: ['$10,000,000'] }, { pos: [0, -0.4, 0.3], s: 0.4 }] } }],
      props: [{ name: 'crate', opts: { color: '#4a2a1a' }, at: [0, 0, -1.4], s: [2.4, 0.8, 1] }], fx: [{ type: 'motes' }] },
    // 11. the question
    { set: 'void', mood: 'stage', music: 'hope', cam: { at: [0, 4, 0], dist: 15, pitch: 2, move: 'push', amt: 0.25 },
      actors: [{ look: 'jim', do: [[0, 'faces'], ['@Tell-0.2', 'point']], face: [[0, 'grin'], ['@Tell', 'happy']] }],
      fx: [{ type: 'sparkle', at: 0 }] },
  ],
});

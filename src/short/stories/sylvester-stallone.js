// "The life of Sylvester Stallone" — sold his dog, wrote Rocky, bought the dog back.
import STORY from '../../stories/sylvester-stallone.json';
import { bio } from '../bio/story.js';

const HAIR = '#1a120a';
const looks = {
  sly: { shirt: '#6a5a4a', pants: '#2a2a33', acc: [`hair:slick:${HAIR}`, 'jacket::#3a2a20'] },
  tux: { shirt: '#f4f4f0', pants: '#111114', acc: [`hair:slick:${HAIR}`, 'jacket::#111114', 'bowtie:#111114'] },
  boxer: { shirt: '#e8e2d2', pants: '#111114', acc: [`hair:short:${HAIR}`, 'gloves:#c0392b'] },
  rival: { shirt: '#e8e2d2', pants: '#f4f4f0', acc: ['hair:afro:#1a1a1a', 'gloves:#c0392b'] },
  soldier: { shirt: '#4a5a2a', pants: '#3a4a2a', acc: ['hair:long:#1a120a', 'hat:band:#c0392b'] },
  baby: { shirt: '#f4f4f0', pants: '#f4f4f0', acc: [], scale: 0.42 },
  kid: { shirt: '#2d5bd6', pants: '#3a3a44', acc: [`hair:short:${HAIR}`], scale: 0.62 },
  bully1: { shirt: '#c0392b', pants: '#3a3a44', acc: ['hair:part:#8a5a2a'], scale: 0.64 },
  bully2: { shirt: '#3a8a4a', pants: '#3a3a44', acc: ['hair:buzz:#3a2a1a'], scale: 0.6 },
  doctor: { shirt: '#f4f4f0', pants: '#6a8aa8', acc: ['hair:short:#7a7a7a', 'glasses'] },
  agent: { shirt: '#f4f4f0', pants: '#2a2a33', acc: ['hair:slick:#5a5a5a', 'jacket::#2a2a33', 'tie:#2d5bd6'] },
  exec: { shirt: '#f4f4f0', pants: '#111114', acc: ['hair:short:#b0b0b0', 'jacket::#3a3a44', 'tie:#c0392b', 'glasses'] },
  buyer: { shirt: '#8a6a3a', pants: '#3a3a44', acc: ['hair:short:#6a4a2a', 'hat:cap:#2d5bd6'] },
};
const DOG = { color: '#9a6a3a' };

export const SYLVESTER_STALLONE = bio(STORY, {
  looks,
  scenes: [
    // 1. hook: so broke he sold his dog ... Best Picture
    [
      { set: 'room', setOpts: { kind: 'poor' }, mood: 'warm', music: 'sad', cam: { at: [0, 2.6, 0], dist: 16, yaw: 15, pitch: 6, move: 'push', amt: 0.18 },
        actors: [{ look: 'sly', do: 'sitsad', face: 'sad', at: [-0.8, 0, 1], yaw: 20 }],
        props: [{ name: 'dog', opts: DOG, at: [1.4, 0, 1.6], ry: -60 }], fx: [{ type: 'motes' }] },
      { from: '@Best-0.25', set: 'stage', setOpts: { kind: 'awards', crowd: true, hype: 0.8 }, mood: 'gold', music: 'triumph', cam: { at: [0, 3.6, 0], dist: 16, yaw: -10, move: 'push', amt: 0.2 },
        actors: [{ look: 'tux', do: 'holdup', face: 'grin', at: [0, 0, 1], hold: { R: ['trophy', { s: 0.6 }] } }],
        fx: [{ type: 'confetti', at: '@Picture', palette: 'gold' }], sfx: [['@Picture', 'crowd', 0.6]] },
    ],
    // 2. 1946: forceps paralyze part of his face
    { set: 'room', setOpts: { kind: 'hospital' }, mood: 'hospital', music: 'sad', cam: { at: [0, 2.6, 0], dist: 15, yaw: 20, pitch: 10, move: 'push', amt: 0.2 },
      actors: [
        { look: 'doctor', do: [[0, 'look'], ['@paralyze', 'shock']], face: [[0, 'flat'], ['@paralyze', 'shock']], at: [-1.8, 0, 0.5], yaw: 50 },
        { look: 'baby', do: 'cradle', face: [[0, 'happy'], ['@paralyze', 'sad']], at: [0.8, 0, 1.2], yaw: -10 },
      ],
      props: [{ name: 'monitor', at: [2.6, 0, -1.5] }], sfx: [['@paralyze', 'sad', 0.6]] },
    // 3. kids mock his speech; agents reject him
    [
      { set: 'room', setOpts: { kind: 'classroom' }, mood: 'indoor', music: 'sad', cam: { at: [0, 2.2, 5.2], dist: 14, yaw: 0, pitch: 6, move: 'push', amt: 0.15 },
        actors: [
          { look: 'kid', do: 'sad', face: 'cry', at: [0, 0, 5.8] },
          { look: 'bully1', do: 'laugh', face: 'grin', at: [-2.4, 0, 5], yaw: 40 },
          { look: 'bully2', do: 'point', face: 'grin', at: [2.4, 0, 5], yaw: -40 },
        ], sfx: [['@mock', 'laugh', 0.5]] },
      { from: '@Agents-0.2', set: 'room', setOpts: { kind: 'office' }, mood: 'indoor', cam: { at: [0, 3, 0], dist: 16, yaw: 10, pitch: 6, move: 'push', amt: 0.15 },
        actors: [
          { look: 'sly', do: [[0, 'beg'], ['@again', 'sad']], face: [[0, 'determined'], ['@reject', 'sad']], at: [-1.4, 0, 1.2], yaw: 60 },
          { look: 'agent', do: [[0, 'shrug'], ['@again', 'point']], face: 'angry', at: [1.6, 0, 0], yaw: -60 },
        ],
        props: [{ name: 'desk', at: [1.6, 0, -1.4] }], sfx: [['@reject', 'slam', 0.6]] },
    ],
    // 4. sells his dog Butkus for forty dollars
    { set: 'street', setOpts: { night: true, kind: 'brooklyn' }, mood: 'night', music: 'sad', cam: { at: [0, 2.8, 0], dist: 16, yaw: 0, pitch: 6, move: 'push', amt: 0.2 },
      actors: [
        { look: 'sly', do: [[0, 'sad'], ['@forty', 'cry']], face: 'cry', at: [-1.5, 0, 1.4], yaw: 50 },
        { look: 'buyer', do: 'show', face: 'flat', at: [1.6, 0, 1], yaw: -50, hold: { R: ['bill', { text: '$40' }, { s: 0.6 }] } },
      ],
      props: [{ name: 'dog', opts: DOG, at: [0.4, 0, 2.2], ry: -90 }, { name: 'streetlamp', at: [-3.6, 0, -1.5] }],
      fx: [{ type: 'rain' }], sfx: [['@forty', 'sad', 0.5]] },
    // 5. 1975: watches an unknown boxer go the distance
    [
      { set: 'room', setOpts: { kind: 'poor' }, mood: 'warm', music: 'tense', cam: { at: [0, 2.4, 1], dist: 15, yaw: -15, pitch: 6, move: 'push', amt: 0.15 },
        actors: [{ look: 'sly', do: [[0, 'sit'], ['@unknown', 'lookup']], face: [[0, 'flat'], ['@unknown', 'shock']], at: [-1.4, 0, 1], yaw: 70 }],
        props: [{ name: 'tv', opts: { text: 'LIVE FIGHT' }, at: [2.2, 0, 0.4], ry: -70 }, { name: 'couch', at: [-2.2, 0, 0.7], ry: 70 }] },
      { from: '@distance-0.3', set: 'ring', setOpts: { crowd: true, hype: 0.9 }, mood: 'stage', music: 'action', cam: { at: [0, 3.2, 0], dist: 16, yaw: 25, pitch: 6, move: 'orbit', amt: 20 },
        actors: [
          { look: 'boxer', do: 'guard', face: 'determined', at: [-1.4, 0, 0.6], yaw: 80 },
          { look: 'rival', do: 'punch', face: 'angry', at: [1.4, 0, 0.2], yaw: -80 },
        ], sfx: [['@Muhammad', 'punch', 0.6], ['@Ali', 'punch', 0.6]], fx: [{ type: 'flashes', at: 0, rate: 1.4 }] },
    ],
    // 6. writes Rocky in three days
    { set: 'room', setOpts: { kind: 'poor', night: true }, mood: 'warm', music: 'hope', cam: { at: [0, 2.8, 0], dist: 15, yaw: 20, pitch: 8, move: 'push', amt: 0.2 },
      actors: [{ look: 'sly', do: 'write', face: [[0, 'determined'], ['@three', 'grin']], at: [0, 0, 0.6] }],
      props: [{ name: 'desk', at: [0, 0, 2] }, { name: 'lamp', at: [1.6, 0, 1.8] }, { name: 'paper', opts: { head: 'ROCKY', sub: 'by S. Stallone' }, at: [-1.8, 0.2, 2.4], ry: 20, s: 0.7 }],
      fx: [{ type: 'sparkle', at: '@Rocky' }, { type: 'motes' }] },
    // 7. studios offer a fortune; no ... unless he plays Rocky
    { set: 'room', setOpts: { kind: 'office' }, mood: 'gold', music: 'tense', cam: { at: [0, 3, 0], dist: 16, yaw: -10, pitch: 6, move: 'push', amt: 0.2 },
      actors: [
        { look: 'exec', do: [[0, 'holdup'], ['@says-0.2', 'shock']], face: [[0, 'grin'], ['@says', 'shock']], at: [1.6, 0, 0.6], yaw: -60, hold: { R: ['check', { text: ['$$$$$$'], to: 'ROCKY SCRIPT' }, { pos: [0, 0, 0.3], s: 0.5 }] } },
        { look: 'sly', do: [[0, 'look'], ['@says', 'shrug'], ['@plays', 'point']], face: [[0, 'flat'], ['@says', 'determined']], at: [-1.6, 0, 1.2], yaw: 60 },
      ],
      fx: [{ type: 'confetti', at: '@fortune', palette: 'money' }], sfx: [['@fortune', 'cash', 0.6]] },
    // 8. they give in ... buys back his dog
    { set: 'park', mood: 'day', music: 'happy', cam: { at: [0, 2.6, 0], dist: 15, yaw: 10, pitch: 6, move: 'push', amt: 0.2 },
      actors: [{ look: 'sly', do: [[0, 'cheer'], ['@dog-0.4', 'kneel']], face: [[0, 'grin'], ['@dog', 'cry']], at: [-0.6, 0, 1], yaw: 40 }],
      props: [{ name: 'dog', opts: DOG, at: [1, 0, 1.6], ry: -100 }],
      fx: [{ type: 'sparkle', at: '@dog' }], sfx: [['@give', 'cheer', 0.4], ['@dog', 'chime', 0.6]] },
    // 9. 1977: Best Picture ... and Butkus is in the movie
    [
      { set: 'stage', setOpts: { kind: 'awards', crowd: true, hype: 0.9 }, mood: 'gold', music: 'triumph', cam: { at: [0, 3.6, 0], dist: 16, yaw: 12, move: 'orbit', amt: -15 },
        actors: [{ look: 'tux', do: 'cheer', face: 'grin', at: [0, 0, 1], hold: { R: ['trophy', { s: 0.6 }] } }],
        fx: [{ type: 'confetti', at: '@Picture', palette: 'gold' }, { type: 'flashes', at: 0, rate: 1.6 }], sfx: [['@Picture', 'crowd', 0.6]] },
      { from: '@Butkus-0.3', set: 'filmset', mood: 'day', cam: { at: [0, 2.6, 0], dist: 15, yaw: -15, pitch: 6, move: 'push', amt: 0.2 },
        actors: [{ look: 'boxer', do: 'wave', face: 'grin', at: [-0.8, 0, 1], yaw: 20 }],
        props: [{ name: 'dog', opts: DOG, at: [0.9, 0, 1.6], ry: -40 }, { name: 'camera', at: [3.6, 0, -1.2], ry: -30 }, { name: 'clapper', opts: { text: 'ROCKY' }, at: [-3, 1.6, 0], s: 0.6 }],
        fx: [{ type: 'sparkle', at: '@movie' }] },
    ],
    // 10. Rocky, Rambo ... a movie legend
    [
      { set: 'ring', setOpts: { crowd: true, hype: 1 }, mood: 'stage', music: 'epic', cam: { at: [0, 3.4, 0], dist: 16, yaw: -15, move: 'orbit', amt: 25 },
        actors: [{ look: 'boxer', do: 'victory', face: 'grin' }], fx: [{ type: 'flashes', at: 0, rate: 2 }], sfx: [[0.1, 'bell', 0.6]] },
      { from: '@Rambo-0.2', set: 'warroad', mood: 'sunset', cam: { at: [0, 3.2, 0], dist: 16, yaw: 20, pitch: 4, move: 'push', amt: 0.2 },
        actors: [{ look: 'soldier', do: 'flex', face: 'angry' }], fx: [{ type: 'impact', at: 0.1 }] },
      { from: '@legend-0.3', set: 'redcarpet', mood: 'gold', cam: { at: [0, 3.4, 0], dist: 17, yaw: 10, move: 'orbit', amt: -15 },
        actors: [{ look: 'tux', do: 'wave', face: 'grin', at: [0, 0, 2] }], fx: [{ type: 'flashes', at: 0, rate: 2 }, { type: 'confetti', at: 0.1, palette: 'gold' }] },
    ],
    // 11. the question
    { set: 'void', mood: 'stage', music: 'hope', cam: { at: [0, 3.6, 0], dist: 15, pitch: 2, move: 'push', amt: 0.25 },
      actors: [{ look: 'sly', do: [[0, 'think'], ['@Tell-0.2', 'point']], face: [[0, 'flat'], ['@Tell', 'happy']], at: [-0.6, 0, 0.6] }],
      props: [{ name: 'dog', opts: DOG, at: [1.2, 0, 1.2], ry: -40 }], fx: [{ type: 'sparkle', at: 0 }] },
  ],
});

// "The life of Charlie Chaplin" — the workhouse to the most famous man on Earth, shot like a silent film.
import STORY from '../../stories/charlie-chaplin.json';
import { bio } from '../bio/story.js';

const HAIR = '#1a1210';
const looks = {
  tramp: { shirt: '#f4f4f0', pants: '#3a3a3a', acc: [`hair:curly:${HAIR}`, 'hat:bowler:#111114', 'mustache:#111114', 'jacket::#1a1a1a', 'tie:#111114', 'shoes:#111114'] },
  dapper: { shirt: '#f4f4f0', pants: '#1a1a1a', acc: [`hair:curly:${HAIR}`, 'jacket::#1a1a1a', 'bowtie:#111114'] },
  old: { shirt: '#f4f4f0', pants: '#111114', acc: ['hair:curly:#e8e8e8', 'jacket::#111114', 'bowtie:#111114'] },
  uniform: { shirt: '#6a6a6a', pants: '#6a6a6a', acc: [`hair:slick:${HAIR}`, 'jacket::#5a5a5a', 'belt'] },
  director: { shirt: '#f4f4f0', pants: '#5a5a5a', acc: [`hair:curly:${HAIR}`, 'vest:#3a3a3a'] },
  kid: { shirt: '#8a8a8a', pants: '#4a4a4a', acc: [`hair:curly:${HAIR}`, 'hat:cap:#3a3a3a'], scale: 0.58 },
  kidpoor: { shirt: '#9a9a9a', pants: '#6a6a6a', acc: [`hair:buzz:${HAIR}`], scale: 0.6 },
  teen: { shirt: '#f4f4f0', pants: '#3a3a3a', acc: [`hair:curly:${HAIR}`, 'vest:#2a2a2a', 'hat:bowler:#111114'], scale: 0.84 },
  mom: { shirt: '#7a7a7a', pants: '#4a4a4a', acc: ['hair:bun:#3a2a1a', 'lashes', 'skirt::#4a4a4a'] },
  dad: { shirt: '#f4f4f0', pants: '#2a2a2a', acc: ['hair:slick:#2a1a10', 'jacket::#2a2a2a', 'hat:top:#111114'] },
  nurse: { shirt: '#f4f4f0', pants: '#f4f4f0', acc: ['hair:bun:#5a5a5a', 'lashes', 'apron::#f4f4f0'] },
  matron: { shirt: '#3a3a3a', pants: '#3a3a3a', acc: ['hair:bun:#6a6a6a', 'lashes', 'glasses', 'skirt::#3a3a3a'] },
  crew1: { shirt: '#f4f4f0', pants: '#3a3a3a', acc: ['hair:short:#5a3a20', 'hat:cap:#3a3a3a'] },
};

export const CHARLIE_CHAPLIN = bio(STORY, {
  looks,
  grade: 'bw',
  scenes: [
    // 1. hook: grew up in a workhouse ... the most famous man on Earth
    [
      { set: 'room', setOpts: { kind: 'workhouse' }, mood: 'indoor', music: 'ragtime', cam: { at: [0, 2.4, 1], dist: 15, yaw: 10, pitch: 6, move: 'push', amt: 0.18 },
        actors: [{ look: 'kidpoor', do: 'mop', face: 'sad', at: [0, 0, 2.2], hold: { R: ['mop'] } }], props: [{ name: 'bucket', at: [1.4, 0, 2.6] }] },
      { from: '@most-0.3', set: 'stage', setOpts: { kind: 'theatre', crowd: true, hype: 1 }, mood: 'stage', cam: { at: [0, 3.2, 0], dist: 16, yaw: -10, move: 'orbit', amt: 20 },
        actors: [{ look: 'tramp', do: 'tiphat', face: 'grin', at: [0, 0, 1], hold: { R: ['cane'] } }], fx: [{ type: 'flashes', at: 0, rate: 1.6 }], sfx: [['@famous', 'crowd', 0.6]] },
    ],
    // 2. 1889: London; dad leaves, mom struggles
    [
      { set: 'street', setOpts: { kind: 'london' }, mood: 'day', cam: { at: [0, 2.6, 0], dist: 16, yaw: 0, pitch: 6, move: 'push', amt: 0.15 },
        actors: [
          { look: 'dad', do: 'walk', face: 'flat', at: [1.2, 0, 1], to: [4.6, 0, 0], move: ['@leaves-0.6', 'end'], yaw: 100 },
          { look: 'mom', do: 'cradle', face: 'sad', at: [-1.2, 0, 1.4], yaw: 30 },
          { look: 'kid', do: 'sad', face: 'sad', at: [-2.6, 0, 2.2], yaw: 40 },
        ] },
      { from: '@struggles-0.3', set: 'room', setOpts: { kind: 'poor' }, mood: 'indoor', cam: { at: [0, 2.2, 0], dist: 14, yaw: 15, pitch: 6, move: 'push', amt: 0.18 },
        actors: [{ look: 'mom', do: 'sitsad', face: 'cry', at: [0, 0, 1] }], fx: [{ type: 'motes' }] },
    ],
    // 3. 1896: at seven, a workhouse for the poor
    { set: 'room', setOpts: { kind: 'workhouse' }, mood: 'indoor', cam: { at: [0, 2.6, 1], dist: 16, yaw: -10, pitch: 6, move: 'push', amt: 0.15 },
      actors: [
        { look: 'kidpoor', do: 'mop', face: 'cry', at: [-0.6, 0, 2.4], hold: { R: ['mop'] } },
        { look: { ...looks.kidpoor, acc: ['hair:buzz:#3a2a1a'] }, do: 'mop', face: 'sad', at: [1.8, 0, 1.6], phase: 0.4, hold: { R: ['mop'] } },
        { look: 'matron', do: 'point', face: 'angry', at: [-2.6, 0, 0.6], yaw: 40 },
      ], sfx: [['@workhouse', 'slam', 0.5]] },
    // 4. mom taken to an asylum; Charlie sleeps on the streets
    [
      { set: 'room', setOpts: { kind: 'hospital' }, mood: 'hospital', cam: { at: [0, 2.4, 0], dist: 15, yaw: 10, pitch: 6, move: 'push', amt: 0.15 },
        actors: [
          { look: 'mom', do: 'sad', face: 'cry', at: [1.2, 0, 0.6], to: [3.6, 0, -0.6], move: ['@asylum-0.5', 'end'], yaw: 120 },
          { look: 'nurse', do: 'walk', face: 'flat', at: [2.2, 0, 1.2], to: [4.4, 0, 0.2], move: ['@asylum-0.5', 'end'], yaw: 120 },
          { look: 'kid', do: 'cry', face: 'cry', at: [-1.6, 0, 1.6], yaw: 50 },
        ] },
      { from: '@sleeps-0.3', set: 'street', setOpts: { kind: 'london', night: true }, mood: 'night', cam: { at: [0, 2, 0], dist: 14, yaw: 15, pitch: 8, move: 'push', amt: 0.18 },
        actors: [{ look: 'kid', do: 'sleepsit', face: 'sleep', at: [0, 0, 1.4] }], props: [{ name: 'streetlamp', at: [2.2, 0, 0.4] }], fx: [{ type: 'rain' }] },
    ],
    // 5. dances on stage for coins ... joins a comedy troupe
    { set: 'stage', setOpts: { kind: 'theatre', crowd: true, hype: 0.7 }, mood: 'stage', cam: { at: [0, 3, 0], dist: 16, yaw: 10, pitch: 4, move: 'push', amt: 0.2 },
      actors: [{ look: 'teen', do: [[0, 'dance'], ['@troupe-0.4', 'bow']], face: 'grin', at: [0, 0, 1] }],
      props: [{ name: 'coins', at: [-1.4, 0, 2.2] }, { name: 'coins', at: [1.6, 0, 2] }], fx: [{ type: 'sparkle', at: '@coins' }], sfx: [['@coins', 'cash', 0.4], ['@troupe', 'laugh', 0.5]] },
    // 6. 1914: America — he invents the Tramp
    { set: 'filmset', mood: 'day', cam: { at: [0, 3, 0], dist: 16, yaw: -10, pitch: 4, move: 'push', amt: 0.22 },
      actors: [
        { look: 'tramp', do: [[0, 'stand'], ['@Tramp-0.4', 'waddle']], face: [[0, 'flat'], ['@Tramp', 'grin']], at: [-0.6, 0, 1], yaw: 0, hold: { R: ['cane'] } },
        { look: 'crew1', do: [[0, 'look'], ['@Tramp', 'laugh']], face: 'grin', at: [2.4, 0, 1.4], yaw: -50 },
      ],
      props: [{ name: 'camera', at: [3.8, 0, -1.4], ry: -30 }], fx: [{ type: 'burst', at: '@Tramp', actor: 0, y: 3.8 }], sfx: [['@Tramp', 'chime', 0.6]] },
    // 7. the most famous man on the planet
    { set: 'stage', setOpts: { kind: 'theatre', crowd: true, hype: 1 }, mood: 'stage', cam: { at: [0, 3.2, 0], dist: 17, yaw: 15, move: 'orbit', amt: -25 },
      actors: [{ look: 'tramp', do: [[0, 'waddle'], ['@famous-0.2', 'tiphat']], face: 'grin', hold: { R: ['cane'] } }],
      props: [{ name: 'screen', opts: { text: 'THE TRAMP', bg: '#e8e8e8', fg: '#111' }, at: [0, 4, -6] }],
      fx: [{ type: 'flashes', at: 0, rate: 2 }, { type: 'confetti', at: '@famous', palette: 'gold' }], sfx: [['@famous', 'crowd', 0.7]] },
    // 8. writes, directs, stars ... even composes the music
    [
      { set: 'filmset', mood: 'day', cam: { at: [0, 3, 0], dist: 16, yaw: 15, pitch: 6, move: 'push', amt: 0.15 },
        actors: [{ look: 'director', do: [[0, 'write'], ['@directs-0.2', 'point'], ['@stars-0.2', 'dance']], face: 'determined', at: [0, 0, 1] }],
        props: [{ name: 'dirchair', at: [-2, 0, 0.2], ry: 30 }, { name: 'camera', at: [3.6, 0, -1.2], ry: -30 }] },
      { from: '@composes-0.3', set: 'room', setOpts: { kind: 'studio' }, mood: 'warm', cam: { at: [0, 2.8, 0], dist: 15, yaw: 30, pitch: 6, move: 'push', amt: 0.15 },
        actors: [{ look: 'director', do: 'piano', face: 'happy', at: [-1, 0, 0], yaw: 90 }],
        props: [{ name: 'piano', opts: { grand: false }, at: [1.6, 0, 0], ry: -90 }], fx: [{ type: 'sparkle', at: '@music' }] },
    ],
    // 9. 1940: he mocks a dictator on screen
    { set: 'stage', setOpts: { kind: 'theatre', crowd: true, hype: 0.8 }, mood: 'stage', cam: { at: [0, 3.2, 0], dist: 16, yaw: -10, pitch: 4, move: 'push', amt: 0.2 },
      actors: [{ look: 'uniform', do: [[0, 'talk'], ['@Hitler-0.2', 'angry'], ['@Great', 'facepalm']], face: [[0, 'angry'], ['@Great', 'grin']], at: [0, 0, 0.8] }],
      props: [{ name: 'podium', at: [0, 0, 2] }, { name: 'balloon', opts: { color: '#cfcfcf' }, at: [2.4, 0, 0.4] }], sfx: [['@mocks', 'laugh', 0.6], ['@Great', 'laugh', 0.5]] },
    // 10. 1972: barred for twenty years, the longest standing ovation in Oscar history
    [
      { set: 'void', mood: 'indoor', cam: { at: [0, 2.6, 0], dist: 15, yaw: 10, pitch: 6, move: 'push', amt: 0.15 },
        actors: [{ look: 'old', do: 'sad', face: 'sad', at: [0, 0, 1] }], props: [{ name: 'suitcase', at: [1.4, 0, 1.6] }], sfx: [['@Barred', 'slam', 0.6]] },
      { from: '@returns-0.3', set: 'stage', setOpts: { kind: 'awards', crowd: true, hype: 1 }, mood: 'gold', cam: { at: [0, 3.4, 0], dist: 16, yaw: -10, move: 'push', amt: 0.25 },
        actors: [{ look: 'old', do: [[0, 'bow'], ['@ovation', 'tiphat']], face: [[0, 'cry'], ['@history', 'happy']], at: [0, 0, 1] }],
        fx: [{ type: 'confetti', at: '@standing', palette: 'gold' }, { type: 'sparkle', at: '@ovation' }], sfx: [['@longest', 'crowd', 0.9]] },
    ],
    // 11. the question (silent-film twist: what if you couldn't say a word?)
    { set: 'void', mood: 'stage', cam: { at: [0, 3.4, 0], dist: 15, pitch: 2, move: 'push', amt: 0.25 },
      actors: [{ look: 'tramp', do: [[0, 'shrug'], ['@Tell-0.2', 'point']], face: [[0, 'flat'], ['@Tell', 'grin']], hold: { R: ['cane'] } }],
      fx: [{ type: 'sparkle', at: 0 }] },
  ],
});

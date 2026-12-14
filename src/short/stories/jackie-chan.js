// "The life of Jackie Chan" — almost every bone broken, for the movies.
import STORY from '../../stories/jackie-chan.json';
import { bio } from '../bio/story.js';

const HAIR = '#1a1210';
const looks = {
  jackie: { shirt: '#f4f4f0', pants: '#2a2a33', acc: [`hair:mid:${HAIR}`, 'jacket::#3a5a8a'] },
  hurt: { shirt: '#f4f4f0', pants: '#2a2a33', acc: [`hair:mid:${HAIR}`, 'bandage', 'jacket::#3a5a8a'] },
  stunt: { shirt: '#1a1a1a', pants: '#1a1a1a', acc: [`hair:mid:${HAIR}`, 'waist:#c0392b'] },
  tux: { shirt: '#f4f4f0', pants: '#111114', acc: [`hair:slick:${HAIR}`, 'jacket::#111114', 'bowtie:#111114'] },
  kid: { shirt: '#f4f4f0', pants: '#1a1a1a', acc: [`hair:buzz:${HAIR}`, 'waist:#1a1a1a'], scale: 0.6 },
  kid2: { shirt: '#f4f4f0', pants: '#1a1a1a', acc: ['hair:buzz:#2a1a10', 'waist:#1a1a1a'], scale: 0.62 },
  master: { shirt: '#6a2a2a', pants: '#2a2a33', acc: ['hair:bun:#4a4a4a', 'mustache:#4a4a4a'] },
  fighter: { shirt: '#1a1a1a', pants: '#1a1a1a', acc: ['hair:slick:#1a1210', 'shoes:#f4f4f0'] },
  mom: { shirt: '#5a8a6a', pants: '#3a3a44', acc: ['hair:bun:#1a1210', 'lashes'] },
  doctor: { shirt: '#f4f4f0', pants: '#6a8aa8', acc: ['hair:short:#4a4a4a', 'glasses'] },
  crew1: { shirt: '#1a1a1a', pants: '#3a3a44', acc: ['hair:short:#5a3a20', 'hat:cap:#c0392b'] },
  team1: { shirt: '#c0392b', pants: '#1a1a1a', acc: ['hair:short:#1a1210'] },
  team2: { shirt: '#c0392b', pants: '#1a1a1a', acc: ['hair:buzz:#1a1210'] },
};

export const JACKIE_CHAN = bio(STORY, {
  looks,
  scenes: [
    // 1. hook: almost every bone ... for the movies
    { set: 'filmset', mood: 'day', music: 'action', cam: { at: [0, 3, 0], dist: 16, yaw: 15, pitch: 6, move: 'push', amt: 0.2 },
      actors: [
        { look: 'jackie', do: [[0, 'kungfu'], ['@every-0.3', 'fall'], ['@movies-0.4', 'victory']], face: [[0, 'determined'], ['@every', 'shock'], ['@movies', 'grin']], at: [0, 0, 1] },
        { look: 'crew1', do: [[0, 'look'], ['@movies', 'clap']], face: 'shock', at: [-2.6, 0, 1.8], yaw: 50 },
      ],
      props: [{ name: 'camera', at: [3.6, 0, -1.2], ry: -30 }], fx: [{ type: 'impact', at: '@bone' }], sfx: [['@bone', 'crash', 0.6]] },
    // 2. 1954: so poor they almost sell him to the doctor
    { set: 'room', setOpts: { kind: 'hospital' }, mood: 'hospital', music: 'sad', cam: { at: [0, 2.6, 0], dist: 15, yaw: 10, pitch: 8, move: 'push', amt: 0.2 },
      actors: [
        { look: 'mom', do: 'cradle', face: [[0, 'sad'], ['@sell', 'cry']], at: [-1.4, 0, 1.2], yaw: 40 },
        { look: 'doctor', do: 'show', face: 'flat', at: [1.6, 0, 0.6], yaw: -50, hold: { R: ['bill', { text: '$26' }, { s: 0.6 }] } },
      ], sfx: [['@sell', 'sad', 0.5]] },
    // 3. 1961: opera school, dawn to midnight
    [
      { set: 'room', setOpts: { kind: 'dojo' }, mood: 'warm', music: 'tense', cam: { at: [0, 2.4, 0], dist: 15, yaw: 0, pitch: 6, move: 'push', amt: 0.15 },
        actors: [
          { look: 'kid', do: 'blocks', face: 'determined', at: [-0.2, 0, 1.6] },
          { look: 'kid2', do: 'blocks', face: 'sad', at: [-2.2, 0, 0.6], phase: 0.3 },
          { look: 'master', do: 'point', face: 'angry', at: [2, 0, 0.4], yaw: -50, hold: { R: ['cane'] } },
        ] },
      { from: '@Training-0.2', set: 'room', setOpts: { kind: 'dojo', night: true }, mood: 'night', cam: { at: [0, 2.4, 0], dist: 14, yaw: 20, pitch: 6, move: 'push', amt: 0.15 },
        actors: [{ look: 'kid', do: 'kungfu', face: 'sad', at: [0, 0, 1.4] }], fx: [{ type: 'motes' }] },
    ],
    // 4. stuntman ... hit by a martial-arts legend
    { set: 'filmset', mood: 'day', music: 'action', cam: { at: [0, 3, 0], dist: 16, yaw: -15, pitch: 6, move: 'push', amt: 0.18 },
      actors: [
        { look: 'stunt', do: [[0, 'guard'], ['@Bruce-0.1', 'hit'], ['@Lee+0.2', 'fall']], face: [[0, 'determined'], ['@Bruce', 'shock']], at: [1.2, 0, 1], yaw: -80 },
        { look: 'fighter', do: [[0, 'guard'], ['@Bruce-0.3', 'kick']], face: 'angry', at: [-1.4, 0, 0.6], yaw: 80 },
      ],
      props: [{ name: 'camera', at: [-3.8, 0, -1.4], ry: 30 }], fx: [{ type: 'impact', at: '@Bruce' }], sfx: [['@Bruce', 'punch', 0.7]] },
    // 5. jumps off a clock tower ... slides down a pole of lights
    [
      { set: 'tower', mood: 'sunset', music: 'action', cam: { at: [0, 10, 0], dist: 18, yaw: 15, pitch: 2, move: 'drop', amt: 6 },
        actors: [{ look: 'jackie', do: [[0, 'stand'], ['@clock-0.3', 'jump'], ['@tower', 'fall']], face: [[0, 'determined'], ['@tower', 'shock']], at: [0, 8, 0], to: [3, -10, 3], move: ['@tower', '@tower+1'] }],
        sfx: [['@tower', 'whoosh', 0.6]] },
      { from: '@slides-0.2', set: 'void', setOpts: { color: '#0a0a18', ring: '#2a2a48' }, mood: 'night', cam: { at: [0, 5, 0], dist: 18, yaw: 0, pitch: 0, move: 'tilt', amt: -2 },
        actors: [{ look: 'jackie', do: 'slide', face: 'shock', at: [0.5, 9, 0.6], to: [0.5, 0, 0.6], move: [0, 'end'], yaw: -40 }],
        props: [{ name: 'pole', opts: { h: 14 }, at: [0, 0, 0] }], fx: [{ type: 'sparkle', at: '@lights' }] },
    ],
    // 6. 1986: falls from a tree, cracks his skull
    [
      { set: 'park', mood: 'day', music: 'tense', cam: { at: [0, 4, 0], dist: 18, yaw: 10, pitch: 0, move: 'push', amt: 0.15 },
        actors: [{ look: 'stunt', do: [[0, 'hang'], ['@falls', 'fall']], face: 'shock', at: [0.6, 4.4, 1.4], to: [0.6, 0, 1.6], move: ['@falls', '@falls+0.5'] }],
        props: [{ name: 'tree', opts: { h: 9 }, at: [-1, 0, 0] }], fx: [{ type: 'impact', at: '@cracks' }, { type: 'whiteflash', at: '@skull' }], sfx: [['@cracks', 'crash', 0.8]] },
      { from: '@skull+0.2', set: 'room', setOpts: { kind: 'hospital' }, mood: 'hospital', cam: { at: [0, 2.4, -2.6], dist: 15, yaw: 20, pitch: 22, move: 'push', amt: 0.15 },
        actors: [{ look: 'hurt', do: 'lie', face: 'sleep', at: [0, 1.8, -0.2], yaw: 0 }],
        props: [{ name: 'monitor', at: [2.6, 0, -2] }], sfx: [[0.1, 'heart', 0.5]] },
    ],
    // 7. nose, ankle, fingers, back ... all broken
    { set: 'void', mood: 'hospital', music: 'tense', cam: { at: [0, 3, 0], dist: 15, yaw: 0, pitch: 4, move: 'push', amt: 0.2 },
      actors: [{ look: 'hurt', do: [[0, 'limp'], ['@broken-0.2', 'shrug']], face: [[0, 'sad'], ['@back', 'shock'], ['@broken', 'grin']], at: [0, 0, 0.6] }],
      fx: [{ type: 'impact', at: '@nose' }, { type: 'impact', at: '@ankle' }, { type: 'impact', at: '@fingers' }, { type: 'impact', at: '@back' }],
      sfx: [['@nose', 'punch', 0.5], ['@ankle', 'punch', 0.5], ['@fingers', 'punch', 0.5], ['@back', 'punch', 0.6]] },
    // 8. no insurance ... trains his own stunt team
    { set: 'room', setOpts: { kind: 'dojo' }, mood: 'warm', music: 'action', cam: { at: [0, 3, 0], dist: 17, yaw: 0, pitch: 6, move: 'push', amt: 0.18 },
      actors: [
        { look: 'jackie', do: [[0, 'shrug'], ['@trains', 'point']], face: [[0, 'sad'], ['@trains', 'determined']], at: [0, 0, 2] },
        { look: 'team1', do: 'kungfu', face: 'determined', at: [-2.2, 0, -0.4] },
        { look: 'team2', do: 'kungfu', face: 'determined', at: [2.2, 0, -0.4], phase: 0.2 },
      ], fx: [{ type: 'burst', at: '@team', actor: 0, y: 4 }] },
    // 9. 1998: a buddy-cop hit makes him a Hollywood star
    { set: 'redcarpet', mood: 'gold', music: 'triumph', cam: { at: [0, 3.4, 0], dist: 17, yaw: -12, move: 'orbit', amt: 18 },
      actors: [{ look: 'tux', do: [[0, 'wave'], ['@star-0.3', 'cheer']], face: 'grin', at: [0, 0, 2] }],
      fx: [{ type: 'flashes', at: 0, rate: 2 }, { type: 'confetti', at: '@Hollywood', palette: 'gold' }], sfx: [['@Rush', 'crowd', 0.5]] },
    // 10. 2016: honorary award
    { set: 'stage', setOpts: { kind: 'awards', crowd: true, hype: 0.9 }, mood: 'gold', music: 'triumph', cam: { at: [0, 3.6, 0], dist: 16, yaw: 10, move: 'push', amt: 0.22 },
      actors: [{ look: 'tux', do: [[0, 'bow'], ['@honorary-0.2', 'holdup']], face: [[0, 'happy'], ['@honorary', 'cry']], at: [0, 0, 1], hold: { R: ['trophy', { s: 0.6 }] } }],
      fx: [{ type: 'confetti', at: '@honorary', palette: 'gold' }, { type: 'sparkle', at: '@honorary' }], sfx: [['@honorary', 'crowd', 0.7]] },
    // 11. the question
    { set: 'void', mood: 'stage', music: 'hope', cam: { at: [0, 3.6, 0], dist: 15, pitch: 2, move: 'push', amt: 0.25 },
      actors: [{ look: 'jackie', do: [[0, 'kungfu'], ['@Tell-0.2', 'point']], face: [[0, 'determined'], ['@Tell', 'happy']] }],
      fx: [{ type: 'sparkle', at: 0 }] },
  ],
});

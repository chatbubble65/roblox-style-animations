// "The life of Bethany Hamilton" — a shark at 13, surfing again a month later.
import STORY from '../../stories/bethany-hamilton.json';
import { bio } from '../bio/story.js';

const HAIR = '#e8c060';
const looks = {
  beth: { shirt: '#e8508a', pants: '#2a2a44', acc: [`hair:long:${HAIR}`, 'lashes'], scale: 0.9 },
  one: { shirt: '#e8508a', pants: '#2a2a44', acc: [`hair:long:${HAIR}`, 'lashes', 'noarmL'], scale: 0.9 },
  hosp: { shirt: '#e8508a', pants: '#e8508a', acc: [`hair:long:${HAIR}`, 'lashes', 'noarmL', 'bandage'], scale: 0.9 },
  adult: { shirt: '#2d9ad8', pants: '#2a2a44', acc: [`hair:long:${HAIR}`, 'lashes', 'noarmL'] },
  gown: { shirt: '#f4f4f0', pants: '#f4f4f0', acc: [`hair:long:${HAIR}`, 'lashes', 'lipstick', 'noarmL', 'skirt::#f4f4f0'] },
  kid: { shirt: '#f1c40f', pants: '#2d5bd6', acc: [`hair:ponytail:${HAIR}`, 'lashes'], scale: 0.55 },
  kid8: { shirt: '#f1c40f', pants: '#2d5bd6', acc: [`hair:ponytail:${HAIR}`, 'lashes'], scale: 0.62 },
  dad: { shirt: '#3a8a6a', pants: '#3a3a44', acc: ['hair:short:#8a6a3a'] },
};
// a surfer standing across a board (board along x), on the water
const SURF = (x = 0, z = 1.2, color = '#ffffff') => ({ name: 'surfboard', opts: { color }, at: [x, 0.55, z], ry: 90 });
const LYING = (z = 1) => ({ name: 'surfboard', opts: { stripe: '#e8508a' }, at: [0, 0.45, z] });

export const BETHANY_HAMILTON = bio(STORY, {
  looks,
  scenes: [
    // 1. hook: a shark took her arm ... surfing again a month later
    [
      { set: 'ocean', mood: 'ocean', music: 'tense', cam: { at: [0, 1.4, 1.2], dist: 20, yaw: 90, pitch: 8, move: 'push', amt: 0.2 },
        actors: [{ look: 'beth', do: 'paddle', face: 'flat', at: [0, 0.5, -1.5], yaw: 0 }],
        props: [LYING(1), { name: 'fin', path: [[0, [-3, 0, -9]], ['@shark', [-1.4, 0, -3], 'out']] }],
        fx: [{ type: 'whiteflash', at: '@arm' }], sfx: [['@shark', 'splash', 0.7], ['@arm', 'boom', 0.6]] },
      { from: '@month-0.3', set: 'ocean', mood: 'ocean', music: 'triumph', cam: { at: [0, 2.6, 0], dist: 15, yaw: -15, pitch: 4, move: 'orbit', amt: 20 },
        actors: [{ look: 'one', do: 'surf', face: 'grin', at: [0, 0.72, 1.2] }],
        props: [SURF(0, 1.2), { name: 'wave', at: [0, 0, -8] }], fx: [{ type: 'sparkle', at: '@surfing' }], sfx: [['@surfing', 'splash', 0.5]] },
    ],
    // 2. 1990: Hawaii, on a surfboard before she can read
    { set: 'ocean', setOpts: { beach: true, calm: true }, mood: 'ocean', music: 'happy', cam: { at: [0, 2, 0], dist: 14, yaw: 15, pitch: 6, move: 'push', amt: 0.2 },
      actors: [{ look: 'kid', do: 'surf', face: 'grin', at: [0, 0.72, 1.2] }],
      props: [SURF(0, 1.2, '#f1c40f')], fx: [{ type: 'sparkle', at: '@surfboard' }] },
    // 3. by eight, winning competitions
    { set: 'ocean', setOpts: { beach: true, calm: true }, mood: 'ocean', music: 'happy', cam: { at: [0, 2.2, -19], dist: 14, yaw: 0, pitch: 6, move: 'push', amt: 0.2 },
      actors: [
        { look: 'kid8', do: [[0, 'cheer'], ['@winning', 'holdup']], face: 'grin', at: [0, 0.4, -20.6], hold: { R: ['trophy', { s: 0.45 }] } },
        { look: 'dad', do: 'clap', face: 'happy', at: [-2.2, 0.4, -21.4], yaw: 40 },
      ],
      props: [{ name: 'surfboard', at: [2, 2.6, -22.4], rot: [-80, 0, 0] }], fx: [{ type: 'confetti', at: '@winning', palette: 'gold' }] },
    // 4. 2003: Halloween morning, lying on her board
    { set: 'ocean', setOpts: { calm: true }, mood: 'ocean', music: 'tense', cam: { at: [0, 1.4, 1.2], dist: 20, yaw: 90, pitch: 8, move: 'push', amt: 0.2 },
      actors: [{ look: 'beth', do: 'prone', face: 'flat', at: [0, 0.5, -1.5], yaw: 0 }],
      props: [LYING(1), { name: 'fin', path: [[0, [-4, 0, -12]], ['end', [-2.4, 0, -5]]] }], fx: [{ type: 'motes' }], sfx: [['@board', 'heart', 0.5]] },
    // 5. a fourteen-foot tiger shark bites off her left arm
    { set: 'ocean', setOpts: { calm: true }, mood: 'ocean', music: 'tense', cam: { at: [-1, 1.4, 1.2], dist: 21, yaw: 90, pitch: 8, move: 'crash', amt: 0.25 },
      actors: [{ look: 'beth', do: 'prone', face: [[0, 'flat'], ['@tiger', 'shock']], at: [0, 0.5, -1.5], yaw: 0 }],
      props: [LYING(1), { name: 'shark', opts: { s: 0.8 }, path: [[0, [-7, -2.4, -3]], ['@shark', [-3.4, -0.4, -1.4], 'out'], ['@bites', [-1.6, 0.4, -0.6]]], ry: 70 }],
      fx: [{ type: 'whiteflash', at: '@bites' }, { type: 'shake', at: '@bites' }, { type: 'fadeout', at: '@arm', dur: 0.5 }], sfx: [['@shark', 'riser', 0.5], ['@bites', 'crash', 0.8]] },
    // 6. loses sixty percent of her blood
    { set: 'room', setOpts: { kind: 'hospital' }, mood: 'hospital', music: 'sad', cam: { at: [0, 2.4, -2.6], dist: 15, yaw: 20, pitch: 22, move: 'push', amt: 0.18 },
      actors: [{ look: 'hosp', do: 'lie', face: 'sleep', at: [0, 1.8, -0.2], yaw: 0 }],
      props: [{ name: 'monitor', at: [2.6, 0, -2] }],
      fx: [{ type: 'fadein', at: 0, dur: 0.6 }], sfx: [[0.2, 'heart', 0.6], ['@percent', 'heart', 0.6]] },
    // 7. just 26 days later ... back on her board
    { set: 'ocean', setOpts: { beach: true }, mood: 'ocean', music: 'hope', cam: { at: [0, 2.4, -19], dist: 15, yaw: 20, pitch: 6, move: 'push', amt: 0.18 },
      actors: [{ look: 'one', do: [[0, 'walkcarry'], ['@back-0.3', 'cheer']], face: 'determined', at: [-2.4, 0.4, -20.6], to: [0.4, 0.4, -20.6], move: [0, '@back-0.3'], yaw: 90, hold: { R: ['surfboard', {}, { pos: [0.6, -0.4, 0], rot: [0, 0, 90], s: 0.45 }] } }],
      fx: [{ type: 'sparkle', at: '@back' }], sfx: [['@26', 'chime', 0.5]] },
    // 8. learns to surf with one arm, kicking harder to paddle
    [
      { set: 'ocean', mood: 'ocean', music: 'hope', cam: { at: [0, 1.4, 1.2], dist: 20, yaw: -90, pitch: 8, move: 'push', amt: 0.18 },
        actors: [{ look: 'one', do: 'paddle1', face: 'determined', at: [0, 0.5, -1.5], yaw: 0 }], props: [LYING(1)], sfx: [['@kicking', 'splash', 0.5]] },
      { from: '@paddle-0.4', set: 'ocean', mood: 'ocean', cam: { at: [0, 2.6, 0], dist: 15, yaw: 15, pitch: 4, move: 'orbit', amt: -20 },
        actors: [{ look: 'one', do: 'surf', face: 'grin', at: [0, 0.72, 1.2] }], props: [SURF(0, 1.2), { name: 'wave', at: [0, 0, -8] }] },
    ],
    // 9. 2005: a national title
    { set: 'ocean', setOpts: { beach: true, calm: true }, mood: 'ocean', music: 'triumph', cam: { at: [0, 2.6, -19], dist: 15, yaw: -10, pitch: 6, move: 'push', amt: 0.22 },
      actors: [{ look: 'one', do: [[0, 'cheer'], ['@national-0.2', 'holdup']], face: 'grin', at: [0, 0.4, -20.6], hold: { R: ['trophy', { s: 0.55 }] } }],
      fx: [{ type: 'confetti', at: '@national', palette: 'gold' }, { type: 'burst', at: '@title', actor: 0, y: 3.4 }], sfx: [['@title', 'crowd', 0.6]] },
    // 10. 2011: her story becomes a movie
    { set: 'redcarpet', mood: 'gold', music: 'triumph', cam: { at: [0, 3.2, 0], dist: 16, yaw: 12, move: 'orbit', amt: -18 },
      actors: [{ look: 'gown', do: 'wave', face: 'grin', at: [0, 0, 2] }],
      fx: [{ type: 'flashes', at: 0, rate: 2 }, { type: 'sparkle', at: '@Soul' }] },
    // 11. the question
    { set: 'void', mood: 'stage', music: 'hope', cam: { at: [0, 3.6, 0], dist: 15, pitch: 2, move: 'push', amt: 0.25 },
      actors: [{ look: 'adult', do: [[0, 'wave'], ['@Tell-0.2', 'point']], face: [[0, 'grin'], ['@Tell', 'happy']] }],
      fx: [{ type: 'sparkle', at: 0 }] },
  ],
});

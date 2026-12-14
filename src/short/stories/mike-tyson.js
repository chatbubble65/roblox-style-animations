// "The life of Mike Tyson" — 38 arrests by 13, youngest heavyweight champ, the fall and the comeback.
import STORY from '../../stories/mike-tyson.json';
import { bio } from '../bio/story.js';

const SKIN = '#f5cd30'; // bare chest
const HAIR = '#1a1210';
const looks = {
  mike: { shirt: SKIN, pants: '#111114', acc: [`hair:buzz:${HAIR}`, 'gloves:#111114', 'shoes:#111114'] },
  champ: { shirt: SKIN, pants: '#111114', acc: [`hair:buzz:${HAIR}`, 'gloves:#111114', 'shoes:#111114', 'belt'] },
  old: { shirt: SKIN, pants: '#111114', acc: ['hair:buzz:#4a4a4a', 'beard:#6a6a6a', 'tattoo', 'gloves:#111114'] },
  sad: { shirt: '#4a4a55', pants: '#2a2a33', acc: [`hair:buzz:${HAIR}`, 'tattoo'] },
  inmate: { shirt: '#e8792a', pants: '#e8792a', acc: [`hair:buzz:${HAIR}`] },
  kid: { shirt: '#6a8aa8', pants: '#3a3a44', acc: [`hair:buzz:${HAIR}`, 'glasses'], scale: 0.6 },
  kid2: { shirt: '#c0392b', pants: '#3a3a44', acc: [`hair:buzz:${HAIR}`], scale: 0.66 },
  teen: { shirt: '#f4f4f0', pants: '#3a3a44', acc: [`hair:buzz:${HAIR}`, 'gloves:#c0392b'], scale: 0.82 },
  bully1: { shirt: '#3a8a4a', pants: '#2a2a33', acc: ['hair:short:#5a3a20'], scale: 0.72 },
  bully2: { shirt: '#8a3a8a', pants: '#2a2a33', acc: ['hair:short:#2a1a10', 'hat:cap:#2d5bd6'], scale: 0.74 },
  cop: { shirt: '#2a3a6a', pants: '#1a2244', acc: ['hair:short:#4a3a2a', 'hat:cap:#1a2244'] },
  coach: { shirt: '#6a7a8a', pants: '#2a2a33', acc: ['hair:short:#3a2a1a', 'hat:cap:#3a3a44'] },
  cus: { shirt: '#f4f4f0', pants: '#3a3a44', acc: ['hair:buzz:#b0b0b0', 'jacket::#5a5a6a', 'glasses'] },
  rival: { shirt: SKIN, pants: '#f4f4f0', acc: ['hair:short:#3a2a1a', 'gloves:#c0392b'] },
};

export const MIKE_TYSON = bio(STORY, {
  looks,
  scenes: [
    // 1. hook: 38 arrests by 13 ... youngest heavyweight champ ever
    [
      { set: 'room', setOpts: { kind: 'cell' }, mood: 'indoor', music: 'tense', cam: { at: [0, 2.4, 0], dist: 15, yaw: 10, pitch: 6, move: 'push', amt: 0.2 },
        actors: [{ look: 'kid2', do: 'sitsad', face: 'angry', at: [0, 0, 1] }], sfx: [['@Arrested', 'slam', 0.6]] },
      { from: '@youngest-0.25', set: 'ring', setOpts: { crowd: true, hype: 1 }, mood: 'stage', music: 'epic', cam: { at: [0, 3.4, 0], dist: 15, yaw: -12, pitch: 4, move: 'push', amt: 0.25 },
        actors: [{ look: 'champ', do: 'victory', face: 'grin' }],
        fx: [{ type: 'impact', at: 0.05 }, { type: 'flashes', at: 0, rate: 2 }, { type: 'confetti', at: '@champ', palette: 'gold' }], sfx: [[0.05, 'bell', 0.6]] },
    ],
    // 2. 1966: bullied in Brooklyn ... until he fights back
    { set: 'street', setOpts: { kind: 'brooklyn' }, mood: 'day', music: 'tense', cam: { at: [0, 2.4, 0], dist: 15, yaw: 0, pitch: 6, move: 'push', amt: 0.18 },
      actors: [
        { look: 'kid', do: [[0, 'cower'], ['@fighting-0.3', 'punch']], face: [[0, 'cry'], ['@fighting', 'angry']], at: [0, 0, 1.6] },
        { look: 'bully1', do: [[0, 'laugh'], ['@fighting', 'fall']], face: [[0, 'grin'], ['@fighting', 'shock']], at: [-2, 0, 0.6], yaw: 40 },
        { look: 'bully2', do: [[0, 'point'], ['@fighting', 'shock']], face: [[0, 'grin'], ['@fighting', 'shock']], at: [2, 0, 0.6], yaw: -40 },
      ], fx: [{ type: 'impact', at: '@back' }], sfx: [['@bullied', 'laugh', 0.4], ['@back', 'punch', 0.7]] },
    // 3. 1979: arrested 38 times by 13
    { set: 'street', setOpts: { night: true, kind: 'brooklyn' }, mood: 'night', music: 'tense', cam: { at: [0, 2.6, 0], dist: 16, yaw: 15, pitch: 6, move: 'push', amt: 0.2 },
      actors: [
        { look: 'kid2', do: 'cower', face: 'angry', at: [-1, 0, 1.6], yaw: -10 },
        { look: 'cop', do: 'point', face: 'angry', at: [1.6, 0, 0.6], yaw: -50 },
      ], fx: [{ type: 'flashes', at: 0, rate: 1.6 }], sfx: [['@38', 'slam', 0.6], ['@times', 'slam', 0.5]] },
    // 4. juvenile detention: a counselor teaches him to box
    { set: 'room', setOpts: { kind: 'gym' }, mood: 'indoor', music: 'hope', cam: { at: [0, 2.8, 0], dist: 16, yaw: 15, pitch: 6, move: 'push', amt: 0.18 },
      actors: [
        { look: 'teen', do: [[0, 'guard'], ['@box-0.4', 'punch']], face: 'determined', at: [-0.8, 0, 1.2], yaw: 50 },
        { look: 'coach', do: 'nod', face: 'happy', at: [1.8, 0, 0.4], yaw: -50 },
      ],
      props: [{ name: 'bag', at: [0.8, 0, 1.6] }, { name: 'bars', opts: { w: 14, h: 9 }, at: [0, 0, -4] }], sfx: [['@box', 'punch', 0.6]] },
    // 5. 1980: Cus D'Amato takes him in, like a father
    { set: 'room', setOpts: { kind: 'home' }, mood: 'warm', music: 'hope', cam: { at: [0, 2.8, 0], dist: 15, yaw: -10, pitch: 6, move: 'push', amt: 0.2 },
      actors: [
        { look: { ...looks.teen, acc: [`hair:buzz:${HAIR}`], scale: 0.9 }, do: [[0, 'stand'], ['@father-0.5', 'hug']], face: [[0, 'flat'], ['@father', 'happy']], at: [0.9, 0, 1.2], yaw: -60 },
        { look: 'cus', do: [[0, 'wave'], ['@father-0.5', 'hug']], face: 'happy', at: [-0.9, 0, 1.2], yaw: 60 },
      ],
      props: [{ name: 'fireplace', at: [0, 0, -3.2] }], fx: [{ type: 'sparkle', at: '@father' }] },
    // 6. 1985: Cus dies before Mike wins a title
    { set: 'park', setOpts: { grave: true, graveText: 'CUS' }, mood: 'sunset', music: 'sad', cam: { at: [0.9, 2.4, -2.2], dist: 17, yaw: -25, pitch: 8, move: 'push', amt: 0.15 },
      actors: [{ look: { shirt: '#2a2a33', pants: '#2a2a33', acc: [`hair:buzz:${HAIR}`, 'jacket::#2a2a33'] }, do: 'kneelsad', face: 'cry', at: [2.3, 0, -1.8], yaw: -100 }],
      fx: [{ type: 'motes' }], sfx: [['@dies', 'sad', 0.6]] },
    // 7. 1986: at 20, knocks out the champ — youngest heavyweight champion
    [
      { set: 'ring', setOpts: { crowd: true, hype: 1 }, mood: 'stage', music: 'action', cam: { at: [0, 3.2, 0], dist: 16, yaw: 20, pitch: 6, move: 'push', amt: 0.2 },
        actors: [
          { look: 'mike', do: [[0, 'guard'], ['@knocks-0.4', 'uppercut']], face: 'angry', at: [-1.2, 0, 0.6], yaw: 80 },
          { look: 'rival', do: [[0, 'guard'], ['@knocks', 'fall']], face: [[0, 'determined'], ['@knocks', 'shock']], at: [1.2, 0, 0.4], yaw: -80 },
        ], fx: [{ type: 'impact', at: '@knocks' }, { type: 'whiteflash', at: '@knocks' }], sfx: [['@knocks', 'punch', 0.9], ['@champ', 'crowd', 0.7]] },
      { from: '@youngest-0.3', set: 'ring', setOpts: { crowd: true, hype: 1 }, mood: 'gold', music: 'epic', cam: { at: [0, 3.6, 0], dist: 15, yaw: -10, move: 'orbit', amt: 25 },
        actors: [{ look: 'champ', do: 'victory', face: 'grin' }], fx: [{ type: 'confetti', at: '@heavyweight', palette: 'gold' }, { type: 'flashes', at: 0, rate: 2.4 }], sfx: [['@champion', 'bell', 0.6]] },
    ],
    // 8. 1990: a shocking loss ... and prison
    [
      { set: 'ring', setOpts: { crowd: true, hype: 0.9 }, mood: 'stage', music: 'tense', cam: { at: [0, 2.8, 0], dist: 16, yaw: -20, pitch: 8, move: 'push', amt: 0.2 },
        actors: [
          { look: 'mike', do: [[0, 'guard'], ['@loss-0.3', 'fall']], face: [[0, 'determined'], ['@loss', 'shock']], at: [1, 0, 0.6], yaw: -80 },
          { look: { ...looks.rival, shirt: SKIN, pants: '#2d5bd6' }, do: [[0, 'guard'], ['@loss-0.5', 'punch'], ['@loss+0.4', 'victory']], face: 'determined', at: [-1.4, 0, 0.4], yaw: 80 },
        ], fx: [{ type: 'impact', at: '@shocking' }], sfx: [['@loss', 'punch', 0.8]] },
      { from: '@prison-0.25', set: 'room', setOpts: { kind: 'cell' }, mood: 'indoor', music: 'sad', cam: { at: [0, 2.4, 0], dist: 15, yaw: 10, pitch: 6, move: 'push', amt: 0.2 },
        actors: [{ look: 'inmate', do: 'sitsad', face: 'sad', at: [0, 0, 1] }], sfx: [['@prison', 'slam', 0.7]] },
    ],
    // 9. 1997: an ear, broke, loses everything
    [
      { set: 'ring', setOpts: { crowd: true, hype: 0.9 }, mood: 'stage', music: 'tense', cam: { at: [0, 3.2, 0], dist: 16, yaw: 10, pitch: 6, move: 'crash', amt: 0.2 },
        actors: [{ look: 'mike', do: 'angry', face: 'angry', at: [0, 0, 0.6] }], fx: [{ type: 'impact', at: '@ear' }], sfx: [['@ear', 'boo', 0.8]] },
      { from: '@broke-0.3', set: 'room', setOpts: { kind: 'poor' }, mood: 'warm', music: 'sad', cam: { at: [0, 2.4, 0], dist: 15, yaw: 15, pitch: 6, move: 'push', amt: 0.18 },
        actors: [{ look: 'sad', do: [[0, 'shrug'], ['@everything-0.4', 'sitsad']], face: 'sad', at: [0, 0, 1] }], fx: [{ type: 'motes' }] },
    ],
    // 10. 2024: rebuilds ... at 58 back in the ring
    [
      { set: 'room', setOpts: { kind: 'gym' }, mood: 'warm', music: 'hope', cam: { at: [0, 2.8, 0], dist: 15, yaw: 20, pitch: 6, move: 'push', amt: 0.2 },
        actors: [{ look: 'old', do: 'punch', face: 'determined', at: [-0.6, 0, 1], yaw: 50 }], props: [{ name: 'bag', at: [1, 0, 1.6] }], sfx: [['@rebuilds', 'punch', 0.5]] },
      { from: '@58-0.3', set: 'arena', setOpts: { kind: 'concert', hype: 1, ring: true }, mood: 'stage', music: 'epic', cam: { at: [0, 3.4, 0], dist: 16, yaw: -15, move: 'orbit', amt: 20 },
        actors: [{ look: 'old', do: [[0, 'guard'], ['@ring-0.3', 'raise']], face: 'grin' }],
        fx: [{ type: 'flashes', at: 0, rate: 2.4 }, { type: 'impact', at: '@58' }], sfx: [['@ring', 'crowd', 0.8]] },
    ],
    // 11. the question
    { set: 'void', mood: 'stage', music: 'hope', cam: { at: [0, 3.6, 0], dist: 15, pitch: 2, move: 'push', amt: 0.25 },
      actors: [{ look: 'old', do: [[0, 'guard'], ['@Tell-0.2', 'point']], face: [[0, 'determined'], ['@Tell', 'happy']] }],
      fx: [{ type: 'sparkle', at: 0 }] },
  ],
});

// "The life of Dwayne Johnson" — seven dollars in his pocket.
import STORY from '../../stories/dwayne-johnson.json';
import { bio } from '../bio/story.js';

const HAIR = '#1a120a';
const looks = {
  young: { shirt: '#5a4a3a', pants: '#2a3a5a', acc: [`hair:curly:${HAIR}`, 'jacket::#3a2a20'] },
  teen: { shirt: '#c0392b', pants: '#2a3a5a', acc: [`hair:curly:${HAIR}`], scale: 0.86 },
  player: { shirt: '#1e7a4a', pants: '#f4f4f0', acc: [`hair:curly:${HAIR}`, 'socks:#1e7a4a', 'sweatband:#e8792a'] },
  wrestler: { shirt: '#f5cd30', pants: '#1a1a1a', acc: ['hair:buzz:#1a120a', 'shoes:#1a1a1a'] },
  rock: { shirt: '#1a1a1a', pants: '#2a2a33', acc: ['hair:buzz:#1a120a', 'jacket::#111114'] },
  tux: { shirt: '#f4f4f0', pants: '#111114', acc: ['hair:buzz:#1a120a', 'jacket::#111114', 'bowtie:#111114'] },
  mom: { shirt: '#3a8a8a', pants: '#2a2a33', acc: ['hair:curly:#1a1210', 'lashes'] },
  cop: { shirt: '#2a3a6a', pants: '#1a2244', acc: ['hair:short:#4a3a2a', 'hat:cap:#1a2244'] },
  coach: { shirt: '#e8e2d2', pants: '#2a2a33', acc: ['hair:short:#8a8a8a', 'hat:cap:#c0392b'] },
  crew1: { shirt: '#1a1a1a', pants: '#3a3a44', acc: ['hair:short:#5a3a20', 'hat:cap:#2d5bd6'] },
  rival: { shirt: '#2d5bd6', pants: '#2d5bd6', acc: ['hair:long:#c8a040', 'shoes:#2d5bd6'] },
};
const SEVEN = ['bill', { text: '$7' }, { s: 0.7 }];

export const DWAYNE_JOHNSON = bio(STORY, {
  looks,
  scenes: [
    // 1. hook: seven dollars, that's all
    { set: 'gasstation', setOpts: { night: true }, mood: 'night', music: 'sad', cam: { at: [0, 3, 0], dist: 15, yaw: 10, pitch: 6, move: 'push', amt: 0.25 },
      actors: [{ look: 'young', do: [[0, 'show'], ['@pocket', 'sad']], face: [[0, 'flat'], ['@pocket', 'sad']], at: [0, 0, 2], hold: { R: SEVEN } }],
      fx: [{ type: 'sparkle', at: '@dollars' }], sfx: [['@Seven', 'cash', 0.5]] },
    // 2. 1986: evicted at fourteen, mom cries
    { set: 'park', setOpts: { houses: true }, mood: 'sunset', music: 'sad', cam: { at: [0, 2.6, 0], dist: 16, yaw: 0, pitch: 6, move: 'push', amt: 0.18 },
      actors: [
        { look: 'mom', do: 'cry', face: 'cry', at: [-1.3, 0, 1.2], yaw: 20 },
        { look: 'teen', do: [[0, 'stand'], ['@watches', 'sad']], face: 'sad', at: [1.4, 0, 1.4], yaw: -30 },
      ],
      props: [{ name: 'suitcase', at: [0.2, 0, 2.2] }, { name: 'crate', at: [2.8, 0, 0.6], s: 0.7 }, { name: 'sign', opts: { text: ['EVICTED'], bg: '#c0392b', fg: '#fff', w: 4, h: 1.4, pole: 3 }, at: [-3, 0, -1] }],
      sfx: [['@evicted', 'slam', 0.6]] },
    // 3. arrested again and again ... coach, football team
    [
      { set: 'street', setOpts: { night: true }, mood: 'night', music: 'tense', cam: { at: [0, 2.8, 0], dist: 16, yaw: 10, pitch: 6, move: 'push', amt: 0.2 },
        actors: [
          { look: 'teen', do: 'cower', face: 'angry', at: [-1, 0, 1.4], yaw: -15 },
          { look: 'cop', do: 'point', face: 'angry', at: [1.6, 0, 0.8], yaw: -50 },
        ], fx: [{ type: 'flashes', at: 0, rate: 1.2 }], sfx: [['@arrested', 'slam', 0.5]] },
      { from: '@coach-0.3', set: 'track', setOpts: { crowd: false }, mood: 'day', music: 'hope', cam: { at: [0, 2.8, 0], dist: 16, yaw: -15, pitch: 6, move: 'push', amt: 0.18 },
        actors: [
          { look: 'coach', do: 'point', face: 'happy', at: [-1.5, 0, 1], yaw: 50 },
          { look: { ...looks.player, scale: 0.9 }, do: [[0, 'look'], ['@football', 'cheer']], face: [[0, 'shock'], ['@football', 'grin']], at: [1.4, 0, 1.2], yaw: -40 },
        ], fx: [{ type: 'sparkle', at: '@football' }] },
    ],
    // 4. 1990: Miami, chasing the NFL
    { set: 'track', setOpts: { crowd: true, hype: 0.9 }, mood: 'day', music: 'action', cam: { at: [0, 3, 0], dist: 16, yaw: 30, pitch: 6, move: 'pan', amt: 2 },
      actors: [{ look: 'player', do: 'run', face: 'determined', at: [0, 0, 1], yaw: 90 }],
      sfx: [['@Miami', 'crowd', 0.5]] },
    // 5. injuries end that dream
    { set: 'track', setOpts: { crowd: true, hype: 0.3 }, mood: 'sad', music: 'sad', cam: { at: [0, 2.4, 0], dist: 15, yaw: 10, pitch: 10, move: 'push', amt: 0.2 },
      actors: [{ look: 'player', do: [[0, 'fall'], ['@dream-0.4', 'sitcry']], face: 'cry', at: [0, 0, 1] }],
      fx: [{ type: 'impact', at: '@injuries' }], sfx: [['@injuries', 'crash', 0.6]] },
    // 6. 1995: cut in Canada, drives home with seven dollars
    [
      { set: 'room', setOpts: { kind: 'office' }, mood: 'indoor', cam: { at: [0, 3, 0], dist: 16, yaw: 0, pitch: 6, move: 'push', amt: 0.15 },
        actors: [
          { look: 'coach', do: 'shrug', face: 'flat', at: [1.5, 0, 0.6], yaw: -60 },
          { look: 'young', do: 'sad', face: 'shock', at: [-1.4, 0, 1.2], yaw: 60 },
        ], sfx: [['@Cut', 'slam', 0.5]] },
      { from: '@drives-0.2', set: 'road', setOpts: { kind: 'snow', speed: 14 }, mood: 'sunset', cam: { at: [0, 2.8, 0], dist: 15, yaw: 20, pitch: 6, move: 'push', amt: 0.15 },
        actors: [{ look: 'young', do: [[0, 'drive'], ['@seven', 'show']], face: 'sad', at: [0, 0, 0], hold: { R: SEVEN } }],
        fx: [{ type: 'sparkle', at: '@seven' }] },
    ],
    // 7. 1996: wrestler ... The Rock
    { set: 'ring', setOpts: { crowd: true, hype: 1 }, mood: 'stage', music: 'epic', cam: { at: [0, 3.4, 0], dist: 15, yaw: -10, pitch: 4, move: 'push', amt: 0.25 },
      actors: [{ look: 'wrestler', do: [[0, 'flex'], ['@Rock-0.3', 'eyebrow']], face: [[0, 'determined'], ['@Rock', 'grin']], at: [0, 0, 0.6] }],
      fx: [{ type: 'impact', at: '@Rock' }, { type: 'flashes', at: 0, rate: 2 }], sfx: [['@Rock', 'crowd', 0.7]] },
    // 8. superstar ... then Hollywood calls
    [
      { set: 'ring', setOpts: { crowd: true, hype: 1 }, mood: 'stage', music: 'epic', cam: { at: [0, 3.4, 0], dist: 16, yaw: 20, move: 'orbit', amt: 25 },
        actors: [{ look: 'wrestler', do: 'victory', face: 'grin', at: [-0.8, 0, 0.6] }, { look: 'rival', do: 'fall', face: 'shock', at: [1.6, 0, 0.2], yaw: -60 }],
        fx: [{ type: 'flashes', at: 0, rate: 2 }, { type: 'confetti', at: '@superstar', palette: 'gold' }] },
      { from: '@Hollywood-0.3', set: 'filmset', mood: 'day', music: 'triumph', cam: { at: [0, 3.2, 0], dist: 16, yaw: -15, move: 'push', amt: 0.18 },
        actors: [{ look: 'rock', do: 'eyebrow', face: 'grin', at: [0, 0, 1] }, { look: 'crew1', do: 'clap', face: 'happy', at: [-2.4, 0, 1.6], yaw: 50 }],
        props: [{ name: 'camera', at: [3.6, 0, -1.2], ry: -30 }] },
    ],
    // 9. 2019: highest-paid actor in the world
    { set: 'redcarpet', mood: 'gold', music: 'triumph', cam: { at: [0, 3.4, 0], dist: 16, yaw: 10, move: 'orbit', amt: -18 },
      actors: [{ look: 'tux', do: 'cheer', face: 'grin', at: [0, 0, 2] }],
      fx: [{ type: 'flashes', at: 0, rate: 2 }, { type: 'confetti', at: '@highest', palette: 'money' }], sfx: [['@highest', 'cash', 0.6]] },
    // 10. names his company Seven Bucks
    { set: 'skyline', setOpts: { night: true }, mood: 'night', music: 'hope', cam: { at: [0, 3, 0], dist: 15, yaw: 0, pitch: 4, move: 'push', amt: 0.2 },
      actors: [{ look: 'rock', do: [[0, 'look'], ['@Seven-0.3', 'show']], face: [[0, 'flat'], ['@Seven', 'happy']], at: [0, 0, 1.5], hold: { R: SEVEN } }],
      fx: [{ type: 'sparkle', at: '@Seven' }, { type: 'motes' }], sfx: [['@Bucks', 'chime', 0.6]] },
    // 11. the question
    { set: 'void', mood: 'stage', music: 'hope', cam: { at: [0, 3.8, 0], dist: 15, pitch: 2, move: 'push', amt: 0.25 },
      actors: [{ look: 'rock', do: [[0, 'eyebrow'], ['@Tell-0.2', 'point']], face: [[0, 'grin'], ['@Tell', 'happy']] }],
      fx: [{ type: 'sparkle', at: 0 }] },
  ],
});

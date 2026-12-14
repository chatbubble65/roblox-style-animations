// "The life of Tina Turner" — 36 cents to superstar at 44.
import STORY from '../../stories/tina-turner.json';
import { bio } from '../bio/story.js';
import { seat } from './util.js';

const PIANO = { name: 'piano', opts: { grand: false }, at: [3.4, 0, -1], ry: -90 };

const looks = {
  tina: { shirt: '#1a1a1a', pants: '#1a1a1a', acc: ['hair:spiky:#c8862a', 'lashes', 'lipstick', 'skirt::#1a1a1a', 'jacket::#3a2a20'] },
  star: { shirt: '#d4a020', pants: '#d4a020', acc: ['hair:spiky:#c8862a', 'lashes', 'lipstick', 'skirt::#d4a020'] },
  queen: { shirt: '#f4f4f0', pants: '#f4f4f0', acc: ['hair:spiky:#e0b050', 'lashes', 'lipstick', 'hat:crown:#e8b923'] },
  sixties: { shirt: '#c0392b', pants: '#c0392b', acc: ['hair:mid:#1a1210', 'lashes', 'lipstick', 'skirt::#c0392b'] },
  plain: { shirt: '#6a7a8a', pants: '#3a3a44', acc: ['hair:bun:#3a2a1a', 'lashes', 'apron::#e8e2d2'] },
  kid: { shirt: '#e8c8a0', pants: '#6a5a4a', acc: ['hair:ponytail:#1a1210', 'lashes'], scale: 0.62 },
  teen: { shirt: '#2d5bd6', pants: '#2d5bd6', acc: ['hair:mid:#1a1210', 'lashes', 'skirt::#2d5bd6'], scale: 0.9 },
  band: { shirt: '#f4f4f0', pants: '#111114', acc: ['hair:slick:#1a1210', 'jacket::#3a3a44', 'tie:#111114'] },
};

export const TINA_TURNER = bio(STORY, {
  looks,
  scenes: [
    // 1. hook: 36 cents ... superstar at 44
    [
      { set: 'street', setOpts: { night: true }, mood: 'night', music: 'sad', cam: { at: [0, 2.8, 0], dist: 15, yaw: 10, pitch: 6, move: 'push', amt: 0.22 },
        actors: [{ look: 'tina', do: 'show', face: 'sad', at: [0, 0, 1.5], hold: { R: ['coins', {}, { s: 0.8 }] } }],
        fx: [{ type: 'rain' }, { type: 'sparkle', at: '@cents' }] },
      { from: '@superstar-0.3', set: 'arena', setOpts: { kind: 'concert', hype: 1 }, mood: 'stage', music: 'triumph', cam: { at: [0, 3.6, 0], dist: 17, yaw: -15, move: 'orbit', amt: 25 },
        actors: [{ look: 'star', do: 'belt', face: 'grin', at: [0, 0, 1], hold: { R: ['handmic'] } }],
        fx: [{ type: 'confetti', at: '@44', palette: 'gold' }, { type: 'fireworks', at: '@44' }], sfx: [['@44', 'crowd', 0.6]] },
    ],
    // 2. 1939: picks cotton as a kid
    { set: 'farm', setOpts: { cotton: true, sunset: true }, mood: 'sunset', music: 'soul', cam: { at: [0, 2.4, 0], dist: 15, yaw: 15, pitch: 8, move: 'push', amt: 0.18 },
      actors: [{ look: 'kid', do: 'pick', face: 'sad', at: [0, 0, 2] }], fx: [{ type: 'motes' }] },
    // 3. 1957: grabs a mic in a club ... hired
    { set: 'stage', setOpts: { kind: 'club', crowd: true, hype: 0.5 }, mood: 'stage', music: 'soul', cam: { at: [0, 3.2, 0], dist: 16, yaw: 10, pitch: 4, move: 'push', amt: 0.2 },
      actors: [
        { look: 'teen', do: [[0, 'stand'], ['@microphone-0.2', 'sing']], face: [[0, 'shock'], ['@microphone', 'grin']], at: [-0.8, 0, 1], hold: { R: ['handmic'] } },
        { look: 'band', do: [[0, 'piano'], ['@hires-0.3', 'clap']], face: [[0, 'flat'], ['@hires', 'shock']], ...seat(3.4, -1, -90) },
      ],
      props: [PIANO], sfx: [['@hires', 'cheer', 0.5]] },
    // 4. 1960: they become a hit
    { set: 'stage', setOpts: { kind: 'concert', crowd: true, hype: 0.9 }, mood: 'stage', music: 'soul', cam: { at: [0, 3.4, 0], dist: 16, yaw: -15, move: 'orbit', amt: 20 },
      actors: [
        { look: 'sixties', do: 'dance', face: 'grin', at: [-0.8, 0, 1] },
        { look: 'band', do: 'piano', face: 'flat', ...seat(3.4, -1, -90) },
      ],
      props: [PIANO], fx: [{ type: 'flashes', at: 0, rate: 1.4 }, { type: 'sparkle', at: '@hit' }] },
    // 5. behind the stage: years of abuse
    { set: 'room', setOpts: { kind: 'backstage' }, mood: 'indoor', music: 'tense', cam: { at: [0, 2.2, 0], dist: 15, yaw: 20, pitch: 10, move: 'push', amt: 0.2 },
      actors: [{ look: 'sixties', do: [[0, 'sad'], ['@abuses', 'hugknees']], face: 'cry', at: [0, 0, 1] }],
      fx: [{ type: 'lightning', at: '@abuses' }], sfx: [['@abuses', 'thunder', 0.6]] },
    // 6. 1976: walks out with 36 cents and a gas card
    { set: 'street', setOpts: { night: true }, mood: 'night', music: 'hope', cam: { at: [0, 2.8, 0], dist: 16, yaw: 30, pitch: 6, move: 'push', amt: 0.15 },
      actors: [{ look: 'tina', do: [[0, 'walk'], ['@cents-0.3', 'show']], face: 'determined', at: [-2.4, 0, 1.4], to: [0.4, 0, 1.4], move: [0, '@cents-0.3'], yaw: 90, hold: { R: ['coins', {}, { s: 0.8 }] } }],
      props: [{ name: 'streetlamp', at: [2.6, 0, -0.5] }], fx: [{ type: 'sparkle', at: '@cents' }], sfx: [['@walks', 'slam', 0.4]] },
    // 7. cleans houses to pay the bills
    { set: 'room', setOpts: { kind: 'home' }, mood: 'indoor', music: 'sad', cam: { at: [0, 2.8, 0], dist: 15, yaw: -10, pitch: 6, move: 'push', amt: 0.15 },
      actors: [{ look: 'plain', do: 'mop', face: 'determined', at: [0, 0, 1.4], hold: { R: ['mop'] } }],
      props: [{ name: 'bucket', at: [1.6, 0, 1.8] }] },
    // 8. 1984: at 44, number one
    { set: 'stage', setOpts: { kind: 'concert', crowd: true, hype: 1 }, mood: 'gold', music: 'triumph', cam: { at: [0, 3.6, 0], dist: 16, yaw: 12, move: 'push', amt: 0.25 },
      actors: [{ look: 'star', do: [[0, 'sing'], ['@number-0.3', 'victory']], face: 'grin', at: [0, 0, 1], hold: { R: ['handmic'] } }],
      fx: [{ type: 'confetti', at: '@number', palette: 'gold' }, { type: 'burst', at: '@44', actor: 0, y: 3.5 }], sfx: [['@one', 'crowd', 0.7]] },
    // 9. 1988: 180,000 people in Rio, a world record
    { set: 'arena', setOpts: { kind: 'concert', hype: 1 }, mood: 'stage', music: 'epic', cam: { at: [0, 3.6, 0], dist: 16, yaw: 0, pitch: 8, move: 'pull', amt: 0.3 },
      actors: [{ look: 'star', do: 'belt', face: 'grin', at: [0, 0, 1], hold: { R: ['handmic'] } }],
      fx: [{ type: 'fireworks', at: '@world' }, { type: 'flashes', at: 0, rate: 2 }], sfx: [['@180,000', 'crowd', 0.8]] },
    // 10. 2023: Queen of Rock and Roll ... a legend
    { set: 'void', setOpts: { color: '#2a1a08', ring: '#8a6a20' }, mood: 'gold', music: 'triumph', cam: { at: [0, 3.6, 0], dist: 15, yaw: -10, pitch: 4, move: 'push', amt: 0.2 },
      actors: [{ look: 'queen', do: [[0, 'bow'], ['@Roll', 'wave']], face: 'happy' }],
      fx: [{ type: 'sparkle', at: '@Queen' }, { type: 'confetti', at: '@legend', palette: 'gold' }], sfx: [['@Queen', 'chime', 0.6]] },
    // 11. the question
    { set: 'void', mood: 'stage', music: 'hope', cam: { at: [0, 3.8, 0], dist: 15, pitch: 2, move: 'push', amt: 0.25 },
      actors: [{ look: 'tina', do: [[0, 'hips'], ['@Tell-0.2', 'point']], face: [[0, 'grin'], ['@Tell', 'happy']] }],
      fx: [{ type: 'sparkle', at: 0 }] },
  ],
});

// "The life of Colonel Sanders" — failed at almost everything until 65. His name is held back until the last line;
// the famous white suit only appears at the reveal. No brand logos or signs.
import STORY from '../../stories/colonel-sanders.json';
import { bio } from '../bio/story.js';

const looks = {
  kid: { shirt: '#c8a878', pants: '#5a4a3a', acc: ['hair:part:#6a4a2a', 'hat:cap:#5a4a3a'], scale: 0.56 },
  kid12: { shirt: '#c8a878', pants: '#5a4a3a', acc: ['hair:part:#6a4a2a'], scale: 0.68 },
  farm: { shirt: '#8a6a3a', pants: '#3a4a6a', acc: ['hair:short:#6a4a2a', 'hat:cowboy:#8a6a3a'] },
  soldier: { shirt: '#6a6a3a', pants: '#5a5a3a', acc: ['hair:short:#6a4a2a', 'hat:helmet:#5a5a3a'] },
  rail: { shirt: '#3a4a6a', pants: '#2a3a5a', acc: ['hair:short:#6a4a2a', 'hat:cap:#3a4a6a', 'gloves:#5a4a3a'] },
  lawyer: { shirt: '#f4f4f0', pants: '#2a2a33', acc: ['hair:short:#5a4a3a', 'mustache:#5a4a3a', 'jacket::#3a3a44', 'tie:#7a2a2a'] },
  cook: { shirt: '#f4f4f0', pants: '#3a3a44', acc: ['hair:short:#7a6a5a', 'mustache:#7a6a5a', 'apron::#f4f4f0', 'glasses'] },
  older: { shirt: '#8a8a9a', pants: '#3a3a44', acc: ['hair:short:#d8d8d8', 'mustache:#d8d8d8', 'glasses', 'hat:fedora:#5a5a6a'] },
  colonel: { shirt: '#f4f4f0', pants: '#f4f4f0', acc: ['hair:short:#f4f4f4', 'mustache:#f4f4f4', 'goatee:#f4f4f4', 'glasses', 'jacket::#f4f4f0', 'stringtie:#111114', 'shoes:#f4f4f0'] },
  boss: { shirt: '#f4f4f0', pants: '#2a2a33', acc: ['hair:slick:#3a2a1a', 'jacket::#3a3a44', 'tie:#111114'] },
  client: { shirt: '#c8b898', pants: '#4a4a5a', acc: ['hair:buzz:#3a2a1a', 'jacket::#5a4a3a'] },
  judge: { shirt: '#111114', pants: '#111114', acc: ['hair:short:#c8c8c8', 'glasses', 'jacket::#111114'] },
  teacher: { shirt: '#f4f4f0', pants: '#3a3a44', acc: ['hair:bun:#7a7a7a', 'lashes', 'glasses', 'skirt::#3a3a44'] },
  mom: { shirt: '#6a7a9a', pants: '#3a3a44', acc: ['hair:bun:#5a3a20', 'lashes', 'apron::#e8e2d2'] },
};

export const COLONEL_SANDERS = bio(STORY, {
  looks,
  scenes: [
    // 1. hook: failed at almost everything ... until he was sixty-five (who is he? we don't say yet)
    [
      { set: 'room', setOpts: { kind: 'office' }, mood: 'indoor', music: 'sad', cam: { at: [0, 2.6, 0], dist: 16, yaw: 0, pitch: 6, move: 'push', amt: 0.2 },
        actors: [
          { look: 'older', do: 'sad', face: 'sad', at: [-1.2, 0, 1.2], yaw: 160 },
          { look: 'boss', do: 'point', face: 'angry', at: [1.6, 0, -0.4], yaw: -40 },
        ], sfx: [['@everything', 'slam', 0.6]] },
      { from: '@sixty-0.3', set: 'road', setOpts: { kind: 'fields', speed: 0 }, mood: 'sunset', music: 'hope', cam: { at: [0, 2.6, 0], dist: 15, yaw: 160, pitch: 4, move: 'push', amt: 0.15 },
        actors: [{ look: 'older', do: 'walk', face: 'determined', at: [0, 0, 1], to: [0, 0, -2], yaw: 180, hold: { R: ['suitcase', {}, { s: 0.7 }] } }],
        fx: [{ type: 'sparkle', at: '@five' }, { type: 'motes' }], sfx: [['@sixty', 'chime', 0.5]] },
    ],
    // 2. 1895: dad dies when he's five, so he cooks for the family
    { set: 'room', setOpts: { kind: 'kitchen' }, mood: 'warm', music: 'sad', cam: { at: [0, 2.2, 0], dist: 14, yaw: 15, pitch: 8, move: 'push', amt: 0.2 },
      actors: [{ look: 'kid', do: [[0, 'sad'], ['@cooks-0.3', 'cook']], face: [[0, 'cry'], ['@cooks', 'determined']], at: [0, 0, 1.4] }],
      props: [{ name: 'stove', at: [0, 0, -0.4] }, { name: 'stool', at: [0, 0, 1.4], s: 0.8 }], sfx: [['@dies', 'sad', 0.5]] },
    // 3. drops out of school in seventh grade
    { set: 'room', setOpts: { kind: 'classroom' }, mood: 'indoor', music: 'sad', cam: { at: [0, 2.4, 5.2], dist: 14, yaw: -10, pitch: 6, move: 'push', amt: 0.15 },
      actors: [
        { look: 'kid12', do: 'walk', face: 'sad', at: [-1.2, 0, 5.8], to: [3, 0, 5.6], yaw: 100 },
        { look: 'teacher', do: 'shrug', face: 'sad', at: [-2.6, 0, 4.6], yaw: 40 },
      ], props: [{ name: 'chalkboard', opts: { text: ['GRADE 7'] }, at: [0, 0, -3.6] }], sfx: [['@grade', 'slam', 0.4]] },
    // 4. farmhand, soldier, railroad worker ... fired again and again
    [
      { set: 'farm', setOpts: { barn: true }, mood: 'day', music: 'ragtime', cam: { at: [0, 2.6, 0], dist: 15, yaw: 15, pitch: 6, move: 'push', amt: 0.15 },
        actors: [{ look: 'farm', do: 'shoveled', face: 'flat', at: [0, 0, 1.2] }] },
      { from: '@soldier-0.2', set: 'warroad', mood: 'storm', cam: { at: [0, 2.6, 0], dist: 15, yaw: -15, pitch: 6, move: 'push', amt: 0.15 },
        actors: [{ look: 'soldier', do: 'salute', face: 'determined', at: [0, 0, 1.2] }] },
      { from: '@railroad-0.2', set: 'train', setOpts: { kind: 'coach', night: false, speed: 18 }, mood: 'day', cam: { at: [0, 2.6, 0], dist: 15, yaw: 10, pitch: 6, move: 'push', amt: 0.15 },
        actors: [{ look: 'rail', do: [[0, 'carry'], ['@fired-0.2', 'shock']], face: [[0, 'flat'], ['@fired', 'shock']], at: [0, 0, 1.2] }],
        fx: [{ type: 'impact', at: '@fired' }], sfx: [['@fired', 'slam', 0.6], ['@again', 'slam', 0.5]] },
    ],
    // 5. a lawyer ... until he fights his own client in court
    { set: 'room', setOpts: { kind: 'court' }, mood: 'indoor', music: 'tense', cam: { at: [0, 2.8, 0], dist: 16, yaw: 0, pitch: 6, move: 'push', amt: 0.18 },
      actors: [
        { look: 'lawyer', do: [[0, 'talk'], ['@fights-0.3', 'punch']], face: [[0, 'determined'], ['@fights', 'angry']], at: [-1.2, 0, 1.4], yaw: 70 },
        { look: 'client', do: [[0, 'talk'], ['@fights', 'fall']], face: [[0, 'angry'], ['@fights', 'shock']], at: [1.4, 0, 1.2], yaw: -70 },
        { look: 'judge', do: [[0, 'idle'], ['@court', 'shock']], face: [[0, 'flat'], ['@court', 'shock']], at: [0, 1.2, -2.6] },
      ],
      props: [{ name: 'bench', at: [0, 0, -2] }], fx: [{ type: 'impact', at: '@fights' }], sfx: [['@fights', 'punch', 0.8], ['@court', 'gavel', 0.7]] },
    // 6. 1930: at forty, cooking chicken at a gas station in Kentucky
    { set: 'gasstation', mood: 'day', music: 'hope', cam: { at: [0, 2.8, 0], dist: 16, yaw: 15, pitch: 6, move: 'push', amt: 0.2 },
      actors: [{ look: 'cook', do: [[0, 'cook'], ['@chicken-0.2', 'show']], face: [[0, 'determined'], ['@chicken', 'grin']], at: [0, 0, 1.6], hold: { R: ['drumstick'] } }],
      props: [{ name: 'fryer', at: [-1.8, 0, 1.2] }, { name: 'table', opts: { w: 3, d: 1.6 }, at: [2, 0, 1] }, { name: 'drumstick', at: [1.6, 2.4, 1] }, { name: 'drumstick', at: [2.4, 2.4, 1.2] }],
      fx: [{ type: 'sparkle', at: '@chicken' }], sfx: [['@cooking', 'ding', 0.5]] },
    // 7. a new highway skips his town ... he loses his business
    { set: 'gasstation', mood: 'sunset', music: 'sad', cam: { at: [0, 2.6, 0], dist: 16, yaw: -10, pitch: 6, move: 'push', amt: 0.2 },
      actors: [{ look: 'cook', do: [[0, 'look'], ['@loses', 'sitsad']], face: 'sad', at: [0, 0, 1.6] }],
      props: [{ name: 'sign', opts: { text: ['CLOSED'], bg: '#c0392b', fg: '#fff', w: 3.6, h: 1.2, pole: 3 }, at: [2.4, 0, -0.4], show: ['@loses'] }],
      fx: [{ type: 'motes' }], sfx: [['@highway', 'whoosh', 0.6], ['@loses', 'slam', 0.6]] },
    // 8. 1955: at 65, a social security check ... and a recipe
    { set: 'room', setOpts: { kind: 'poor' }, mood: 'warm', music: 'hope', cam: { at: [0, 2.6, 0], dist: 15, yaw: 10, pitch: 6, move: 'push', amt: 0.2 },
      actors: [{ look: 'older', do: [[0, 'holdup'], ['@recipe-0.3', 'show']], face: [[0, 'sad'], ['@recipe', 'determined']], at: [0, 0, 1.2],
        hold: { R: ['check', { text: ['$105'], to: 'SOCIAL SECURITY' }, { pos: [0, 0, 0.3], s: 0.45 }], L: ['paper', { head: 'RECIPE', sub: '11 herbs & spices' }, { s: 0.45 }] } }],
      fx: [{ type: 'sparkle', at: '@recipe' }], sfx: [['@recipe', 'chime', 0.6]] },
    // 9. drives across America, sleeping in his car
    [
      { set: 'road', setOpts: { kind: 'fields', speed: 18 }, mood: 'day', music: 'hope', cam: { at: [0, 2.8, 0], dist: 15, yaw: 25, pitch: 6, move: 'push', amt: 0.15 },
        actors: [{ look: 'older', do: 'drive', face: 'determined', at: [0, 0, 0], hold: { R: ['wheel'] } }] },
      { from: '@sleeping-0.3', set: 'park', setOpts: { ground: '#4a6a3a' }, mood: 'night', cam: { at: [0, 3, 0], dist: 22, yaw: 10, pitch: 6, move: 'push', amt: 0.15 },
        actors: [{ look: 'older', do: 'sleepsit', face: 'sleep', at: [0, 0, 4] }],
        props: [{ name: 'car', opts: { color: '#5a6a8a', old: true }, at: [0, 0, -6], ry: 90 }], fx: [{ type: 'motes' }] },
    ],
    // 10. 1964: hundreds of restaurants ... sells the company for two million
    [
      { set: 'street', setOpts: { kind: 'city' }, mood: 'day', music: 'triumph', cam: { at: [0, 3, 0], dist: 17, yaw: -10, pitch: 4, move: 'pull', amt: 0.25 },
        actors: [{ look: 'older', do: 'present', face: 'grin', at: [0, 0, 1.6] }],
        props: [-3, 0, 3].map((x, i) => ({ name: 'sign', opts: { text: ['CHICKEN'], bg: '#c0392b', fg: '#fff', w: 3.6, h: 1.2, pole: 4 + i }, at: [x, 0, -3 - i] })),
        fx: [{ type: 'sparkle', at: '@hundreds' }] },
      { from: '@sells-0.3', set: 'room', setOpts: { kind: 'office' }, mood: 'gold', cam: { at: [0, 3, 0], dist: 16, yaw: 10, pitch: 4, move: 'push', amt: 0.22 },
        actors: [
          { look: 'older', do: [[0, 'handshake'], ['@two-0.2', 'holdup']], face: 'grin', at: [-1, 0, 1.2], yaw: 40, hold: { R: ['check', { text: ['$2,000,000'] }, { pos: [0, 0, 0.3], s: 0.5 }] } },
          { look: 'boss', do: 'clap', face: 'happy', at: [1.6, 0, 0.6], yaw: -50 },
        ], fx: [{ type: 'confetti', at: '@million', palette: 'money' }], sfx: [['@million', 'cash', 0.7]] },
    ],
    // 11. the reveal: that man was Colonel Sanders ... then the question
    [
      { set: 'void', setOpts: { color: '#1a0808', ring: '#5a1a1a' }, mood: 'gold', music: 'epic', cam: { at: [0, 3.4, 0], dist: 15, yaw: 0, pitch: 2, move: 'crash', amt: 0.2 },
        actors: [{ look: 'colonel', do: [[0, 'stand'], ['@Colonel', 'tiphat']], face: [[0, 'flat'], ['@Colonel', 'grin']], hold: { R: ['cane'] } }],
        fx: [{ type: 'whiteflash', at: '@Colonel-0.1' }, { type: 'impact', at: '@Colonel' }, { type: 'sparkle', at: '@Sanders' }], sfx: [['@Colonel', 'boom', 0.7], ['@Sanders', 'crowd', 0.5]] },
      { from: '@what-0.2', set: 'void', mood: 'stage', music: 'hope', cam: { at: [0, 3.6, 0], dist: 15, pitch: 2, move: 'push', amt: 0.2 },
        actors: [{ look: 'colonel', do: [[0, 'think'], ['@Tell-0.2', 'point']], face: [[0, 'happy'], ['@Tell', 'grin']] }], fx: [{ type: 'sparkle', at: 0 }] },
    ],
  ],
});

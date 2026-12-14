// "The life of Robert Downey Jr." — prison and addiction, then Iron Man ... and Doctor Doom.
import STORY from '../../stories/robert-downey-jr.json';
import { bio } from '../bio/story.js';

const HAIR = '#2a1a10';
const looks = {
  rdj: { shirt: '#2a2a33', pants: '#1c1c22', acc: [`hair:part:${HAIR}`, `goatee:${HAIR}`, 'jacket::#3a2a2a'] },
  tux: { shirt: '#f4f4f0', pants: '#111114', acc: [`hair:slick:${HAIR}`, `goatee:${HAIR}`, 'jacket::#111114', 'bowtie:#111'] },
  inmate: { shirt: '#e8762a', pants: '#e8762a', acc: [`hair:buzz:${HAIR}`, `goatee:${HAIR}`] },
  kid: { shirt: '#3a7bd5', pants: '#4a4a5a', acc: [`hair:mid:${HAIR}`], scale: 0.62 },
  iron: { shirt: '#b3161e', pants: '#b3161e', acc: ['armor'] },
  doom: { shirt: '#4a4f58', pants: '#3a3f48', acc: ['hair:hood:#1f5a2a', 'cloak::#1f5a2a', 'mask'] },
  dad: { shirt: '#5a4a3a', pants: '#2a2a33', acc: ['hair:short:#6a6a6a', 'glasses:square:#222', 'mustache:#6a6a6a'] },
  cop: { shirt: '#22345a', pants: '#1a2440', acc: ['hair:short:#3a2a1a', 'hat:cap:#1a2440'] },
  judge: { shirt: '#111114', pants: '#111114', acc: ['hair:short:#d8d8d8', 'glasses:round:#222', 'jacket:long:#111114'] },
  crew1: { shirt: '#1a1a1a', pants: '#3a3a44', acc: ['hair:short:#5a3a20', 'hat:cap:#c0392b'] },
  crew2: { shirt: '#5a6a3a', pants: '#2a2a33', acc: ['hair:ponytail:#2a1a10', 'lashes'] },
};

export const ROBERT_DOWNEY_JR = bio(STORY, {
  looks,
  scenes: [
    // 1. hook: a prison cell ... to the highest-paid actor in the world
    [
      { set: 'room', setOpts: { kind: 'cell' }, mood: 'prison', music: 'tense', cam: { at: [0, 3.2, 0], dist: 17, pitch: 4, move: 'push', amt: 0.25 },
        actors: [{ look: 'inmate', do: 'sitsad', face: 'sad', at: [0, 0, 0] }], props: [{ name: 'bed', at: [-3.5, 0, -2] }], sfx: [[0.1, 'slam', 0.6]] },
      { from: '@highest-0.2', set: 'redcarpet', mood: 'gold', music: 'epic', cam: { at: [0, 3.4, 0], dist: 17, yaw: -12, move: 'orbit', amt: 18 },
        actors: [{ look: 'tux', do: [[0, 'wave']], face: 'grin', at: [0, 0, 2], yaw: 10 }],
        fx: [{ type: 'flashes', at: 0.1, rate: 1.6 }, { type: 'sparkle', at: 0.2 }] },
    ],
    // 2. 1970: his dad puts him in a movie at five
    { set: 'filmset', mood: 'indoor', music: 'warm', cam: { at: [0, 2.6, 0], dist: 18, yaw: 10, pitch: 6, move: 'push', amt: 0.15 },
      actors: [
        { look: 'kid', do: [[0, 'stand'], ['@five-0.3', 'wave']], face: [[0, 'flat'], ['@five', 'happy']], at: [1.5, 0, 1.5], yaw: -10 },
        { look: 'dad', do: 'point', face: 'happy', at: [-2.0, 0, 0.5], yaw: 55 },
      ],
      props: [{ name: 'camera', at: [-3.6, 0, -1.6], ry: 60 }, { name: 'clapper', at: [-2.2, 0.1, 3] }] },
    // 3. 1993: nominated for an Oscar at 27
    { set: 'stage', setOpts: { kind: 'awards', crowd: true, hype: 0.7 }, mood: 'stage', music: 'hope', cam: { at: [0, 3.4, 0], dist: 18, pitch: 4, move: 'push', amt: 0.2 },
      actors: [{ look: 'tux', do: [[0, 'stand'], ['@nominated', 'bow']], face: 'happy', at: [0, 0, 1] }],
      fx: [{ type: 'sparkle', at: '@Oscar' }, { type: 'flashes', at: 0.3, rate: 1 }] },
    // 4. addiction takes over; arrest after arrest
    { set: 'street', setOpts: { night: true }, mood: 'night', music: 'sad', cam: { at: [0, 3, 0], dist: 17, yaw: -15, pitch: 4, move: 'push', amt: 0.18 },
      actors: [
        { look: 'rdj', do: [[0, 'stagger'], ['@Arrest', 'sad']], face: 'sad', at: [-1.2, 0, 1.5] },
        { look: 'cop', do: [[0, 'stand'], ['@Arrest', 'point']], face: 'angry', at: [2.0, 0, 0.5], yaw: -60, show: ['@Arrest-0.2', 'end+1'] },
      ],
      moodOpts: { rim: ['#ff3a3a', '#3a6aff', 500] }, fx: [{ type: 'flashes', at: '@Arrest', rate: 2 }] },
    // 5. 1999: prison
    { set: 'room', setOpts: { kind: 'cell' }, mood: 'prison', music: 'sad', cam: { at: [0, 3, 0], dist: 16, yaw: 20, pitch: 2, move: 'pull', amt: 0.2 },
      actors: [{ look: 'inmate', do: 'hugknees', face: 'cry', at: [1, 0, 0] }], sfx: [['@prison', 'slam', 0.7]] },
    // 6. 2000: a hit TV show ... then arrested again, and fired
    [
      { set: 'room', setOpts: { kind: 'studio' }, mood: 'indoor', music: 'happy', cam: { at: [0, 3.2, 0], dist: 18, yaw: 10, move: 'orbit', amt: 12 },
        actors: [
          { look: 'rdj', do: 'talk', face: 'happy', at: [0, 0, 1] },
          { look: 'crew1', do: 'clap', face: 'happy', at: [-4, 0, 2.5], yaw: 40 },
        ],
        props: [{ name: 'lightstand', at: [5, 0, -2] }, { name: 'camera', at: [-6, 0, 2], ry: 70 }] },
      { from: '@arrested-0.2', set: 'room', setOpts: { kind: 'court' }, mood: 'indoor', music: 'tense', cam: { at: [0, 3.4, 0], dist: 18, yaw: -10, pitch: 4, move: 'push', amt: 0.2 },
        actors: [
          { look: 'rdj', do: 'sad', face: 'sad', at: [2, 0, 2], yaw: 160 },
          { look: 'judge', do: [[0, 'stand'], ['@fired-0.3', 'point']], face: 'angry', at: [-1.5, 1.4, -3], yaw: 15 },
        ],
        props: [{ name: 'gavel', at: [-0.4, 3.2, -2.2] }], sfx: [['@fired', 'gavel', 0.8]], fx: [{ type: 'impact', at: '@fired', actor: 0, y: 3 }] },
    ],
    // 7. nobody will hire him ... then he gets clean, for good
    [
      { set: 'room', setOpts: { kind: 'poor' }, mood: 'sad', music: 'sad', cam: { at: [0, 2.6, 0], dist: 16, yaw: 15, move: 'push', amt: 0.15 },
        actors: [{ look: 'rdj', do: 'sitsad', face: 'sad', at: [0, 0, 0] }], props: [{ name: 'chair', at: [0, 0, -0.4] }] },
      { from: '@clean-0.3', set: 'park', setOpts: { ground: '#5a8f3a' }, mood: 'sunset', music: 'hope', cam: { at: [0, 3.6, 0], dist: 16, yaw: -20, pitch: 4, move: 'orbit', amt: 25 },
        actors: [{ look: 'rdj', do: 'stretch', face: 'happy' }], fx: [{ type: 'sparkle', at: '@clean' }, { type: 'motes' }] },
    ],
    // 8. 2008: Marvel takes a chance on him ... Iron Man
    { set: 'void', setOpts: { color: '#0a0a14', ring: '#3a1010' }, mood: 'dark', moodOpts: { rim: ['#ff6a3a', '#3ac8ff', 500] }, music: 'epic',
      cam: { at: [0, 3.4, 0], dist: 15, yaw: -30, pitch: 6, move: 'orbit', amt: 40 },
      actors: [{ look: 'iron', do: [[0, 'stand'], ['@Iron-0.4', 'flex']], face: 'determined' }],
      fx: [{ type: 'impact', at: '@Iron', actor: 0, y: 0.2, size: 1.4 }, { type: 'burst', at: '@Iron', color: '#ffb03a', actor: 0, y: 3 }] },
    // 9. highest-paid actor in the world ... finally wins an Oscar (2024)
    [
      { set: 'filmset', mood: 'gold', music: 'triumph', cam: { at: [0, 3.2, 0], dist: 18, pitch: 4, move: 'push', amt: 0.15 },
        actors: [
          { look: 'rdj', do: 'cheer', face: 'grin', at: [0, 0, 1] },
          { look: 'crew1', do: 'clap', face: 'happy', at: [-4, 0, 1.5], yaw: 40 },
          { look: 'crew2', do: 'cheer', face: 'grin', at: [4, 0, 1.5], yaw: -40, phase: 0.4 },
        ],
        fx: [{ type: 'confetti', at: 0.2, palette: 'money' }], sfx: [[0.2, 'cash', 0.6]] },
      { from: '@finally-0.2', set: 'stage', setOpts: { kind: 'awards', crowd: true, hype: 1 }, mood: 'stage', music: 'triumph', cam: { at: [0, 3.6, 0], dist: 16, pitch: 4, move: 'push', amt: 0.25 },
        actors: [{ look: 'tux', do: 'holdup', face: 'cry', at: [0, 0, 1], hold: { R: ['trophy'] } }],
        fx: [{ type: 'confetti', at: '@Oscar', palette: 'gold' }, { type: 'flashes', at: 0.2, rate: 1.4 }] },
    ],
    // 10. 2024: he's coming back to Marvel ... as Doctor Doom
    [
      { set: 'void', mood: 'stage', music: 'tense', cam: { at: [0, 3.6, 0], dist: 16, pitch: 4, move: 'push', amt: 0.25 },
        actors: [{ look: 'rdj', do: [[0, 'shock'], ['@coming', 'eyebrow']], face: [[0, 'shock'], ['@coming', 'grin']] }] },
      { from: '@Doctor-0.25', set: 'void', setOpts: { color: '#050a06', ring: '#0a2a12' }, mood: 'storm', moodOpts: { rim: ['#3aff6a', '#3aff6a', 600] }, music: 'epic',
        cam: { at: [0, 3.8, 0], dist: 13, yaw: 0, pitch: -6, move: 'push', amt: 0.3 },
        actors: [{ look: 'doom', do: [[0, 'stand'], ['@Doom', 'raise']], face: 'flat' }],
        fx: [{ type: 'lightning', at: '@Doom' }, { type: 'burst', at: '@Doom', color: '#4aff7a', actor: 0, y: 4 }, { type: 'shake', at: '@Doom', amt: 0.3 }] },
    ],
    // 11. the question
    { set: 'void', mood: 'stage', music: 'hope', cam: { at: [0, 4, 0], dist: 15, pitch: 2, move: 'push', amt: 0.25 },
      actors: [{ look: 'rdj', do: [[0, 'point'], ['@Tell-0.2', 'shrug']], face: [[0, 'happy'], ['@Tell', 'grin']] }],
      fx: [{ type: 'sparkle', at: 0 }] },
  ],
});

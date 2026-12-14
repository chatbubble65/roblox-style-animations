// Fit a story's timing to its real voiceover files.
//   node scripts/sync-vo.mjs moonwalk-story
// Reads public/media/vo/<id>/<n>.(mp3|wav), measures each line, and rewrites
// src/stories/<id>.json: line start/end, total duration, voiceFiles + voiceExt.
// The 3D choreography, the soundtrack and the captions all read that file,
// so afterwards run: bash scripts/render-story.sh <id> && npm run captions -- <id> public/media/<id>.mp4
import { execFileSync } from 'child_process';
import fs from 'fs';

const id = process.argv[2];
if (!id) throw new Error('usage: node scripts/sync-vo.mjs <story-id>');
const jsonPath = `src/stories/${id}.json`;
const story = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
const dir = `public/media/vo/${id}`;

let ext = null;
const durations = story.lines.map((l) => {
  const found = ['mp3', 'wav'].map((e) => [e, `${dir}/${l.n}.${e}`]).find(([, f]) => fs.existsSync(f));
  if (!found) throw new Error(`missing voice file for line ${l.n}: ${dir}/${l.n}.mp3 or .wav`);
  if (ext && ext !== found[0]) throw new Error('all voice files must use the same format');
  ext = found[0];
  const out = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', found[1]]).toString();
  return Number(out.trim());
});

let t = story.leadIn;
story.lines.forEach((l, i) => {
  l.start = +t.toFixed(3);
  l.end = +(t + durations[i]).toFixed(3);
  t = l.end + story.gap;
});
story.duration = +(story.lines.at(-1).end + story.tail).toFixed(3);
story.voiceTimingSource = 'voice files';
story.voiceFiles = true;
story.voiceExt = ext;
fs.writeFileSync(jsonPath, JSON.stringify(story, null, 2) + '\n');
console.log(story.lines.map((l) => `${l.n}: ${l.start.toFixed(2)}-${l.end.toFixed(2)}s`).join('\n'));
console.log(`duration ${story.duration}s -> ${jsonPath}`);

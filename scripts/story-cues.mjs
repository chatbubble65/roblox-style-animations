// Export a story's moments (and camera-flash events) from its 3D choreography, so the
// soundtrack (scripts/make_audio.py --cues) hits exactly the same frames as the picture.
//   node scripts/story-cues.mjs mj-life shots/mj-life-cues.json
import fs from 'fs';
import { createServer } from 'vite';

const [id, out] = process.argv.slice(2);
const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const mod = await server.ssrLoadModule(`/src/short/stories/${id}.js`);
const choreo = Object.values(mod).find((v) => v && v.id === id);
const cues = { id, duration: choreo.duration, times: choreo.times, flashes: mod.flashEvents ? mod.flashEvents() : choreo.flashes || [], audio: choreo.audio || null };
fs.writeFileSync(out, JSON.stringify(cues, null, 1));
console.log('wrote', out, Object.keys(cues.times).length, 'moments,', cues.flashes.length, 'flashes');
await server.close();

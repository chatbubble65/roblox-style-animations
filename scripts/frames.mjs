// Capture frames of the short from the built site (dist/).
// node scripts/frames.mjs <outDir> <fps> [dpr] [t1 t2 ...]
// With explicit times only those frames are captured (handy for checks).
// NOCAP=1 renders without the caption (clean plate for Remotion).
import { createRequire } from 'module';
import fs from 'fs';
import { preview } from 'vite';
const { chromium } = createRequire(import.meta.url)('playwright');

const [outDir = 'frames', fps = '30', dpr = '2', ...times] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });
const server = await preview({ preview: { port: 4190 } });
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 540, height: 960 }, deviceScaleFactor: Number(dpr) });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
await page.goto(`http://localhost:4190/short.html?render&dpr=${dpr}${process.env.NOCAP ? '&nocap' : ''}`);
await page.waitForFunction(() => window.shortReady, null, { timeout: 60000 });
await page.evaluate(() => document.fonts.ready);
const list = times.length ? times.map(Number) : Array.from({ length: 4 * Number(fps) }, (_, i) => i / Number(fps));
const stage = await page.$('#stage');
for (const [i, t] of list.entries()) {
  await page.evaluate((t) => window.renderFrame(t), t);
  const name = times.length ? `t${t.toFixed(2)}.png` : `${String(i).padStart(4, '0')}.png`;
  await stage.screenshot({ path: `${outDir}/${name}` });
  if (i % 10 === 0) console.log('frame', i, 't', t.toFixed(2));
}
console.log(errors.length ? 'ERRORS:\n' + errors.join('\n') : 'no console errors');
await browser.close();
server.httpServer.close();

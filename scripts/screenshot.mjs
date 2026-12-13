// Build output must exist (npm run build). Serves dist/ with `vite preview`,
// then captures one frame of each clip into shots/.
import { createRequire } from 'module';
// Uses the machine's preinstalled Playwright (require() honours NODE_PATH, import does not).
const { chromium } = createRequire(import.meta.url)('playwright');
import { preview } from 'vite';

const server = await preview({ preview: { port: 4173 } });
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1200, height: 760 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
await page.goto('http://localhost:4173/');
await page.waitForFunction(() => window.app?.mixer, null, { timeout: 30000 });
const clips = process.argv.slice(2).length ? process.argv.slice(2) : ['Idle', 'Walk', 'Run', 'Jump', 'Wave', 'Dance'];
for (const c of clips) {
  await page.evaluate((c) => window.app.play(c), c);
  await page.waitForTimeout(c === 'Jump' ? 900 : 600);
  await page.screenshot({ path: `shots/${c.toLowerCase()}.png` });
  console.log('shot', c);
}
console.log(errors.length ? 'ERRORS:\n' + errors.join('\n') : 'no console errors');
await browser.close();
server.httpServer.close();

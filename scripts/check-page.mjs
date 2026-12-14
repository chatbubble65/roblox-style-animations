// Open a story page headless and print page errors (debugging): node scripts/check-page.mjs <story-id>
import { createRequire } from 'module';
import { preview } from 'vite';
const { chromium } = createRequire(import.meta.url)('playwright');
const server = await preview({ build: { outDir: process.env.DIST || "dist" }, preview: { port: 4191 } });
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 540, height: 960 } });
page.on('pageerror', (e) => console.log('PAGEERROR', e.message, e.stack?.split('\n').slice(0,4).join(' | ')));
page.on('console', (m) => m.type() === 'error' && console.log('CONSOLE', m.text()));
await page.goto(`http://localhost:4191/short.html?render&dpr=1&story=${process.argv[2]}`);
await page.waitForTimeout(25000);
console.log('ready?', await page.evaluate(() => window.shortReady));
await browser.close(); server.httpServer.close();

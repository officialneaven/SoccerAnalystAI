// Mini-run: measure per-frame cost + duplicate risk at 854x480.
import { chromium } from '/home/hatch/tools/pw/node_modules/playwright/index.mjs';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
const browser = await chromium.launch({ headless: true, args: ['--disable-gpu', '--use-angle=swiftshader', '--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 854, height: 480 } });
await page.route('**/*.fbx', route => route.abort());
const t0 = Date.now();
await page.goto('http://127.0.0.1:8892/demo-timeline.html?timeline=soccertrack-117093-real-cross-header-shot.json&lite=1', { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => window.__demo && window.__demo.ready, null, { timeout: 180000 });
console.log('ready after', ((Date.now() - t0) / 1000).toFixed(1), 's');
await page.addStyleTag({ content: '.err{display:none!important}' });
await page.evaluate(() => window.__demo.setPlaying(false));
for (const t of [0, 6.2, 6.3, 13.3, 15.4]) {
  const s = Date.now();
  await page.evaluate(tt => window.__demo.seek(tt), t);
  await page.waitForTimeout(600);
  const p = `/tmp/demo-frames/mini-${String(t).replace('.', '_')}.png`;
  await page.screenshot({ path: p, timeout: 120000 });
  const h = createHash('md5').update(fs.readFileSync(p)).digest('hex').slice(0, 8);
  console.log('t=', t, 'cost=', ((Date.now() - s) / 1000).toFixed(1), 's md5=', h);
}
await browser.close();

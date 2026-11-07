// Early demo recorder: drives demo-timeline.html deterministically
// (pause + seek per 0.1s frame) and screenshots each frame, so the
// output is exactly 10fps regardless of software-render speed.
// FBX action clips (39MB each) are aborted on purpose: players stay
// in the GLB idle pose and the .err labels are hidden for a clean
// early video. Positions, ball, labels, HUD and event captions are
// all real timeline data. Honest caveat, reported with the video.
import { chromium } from '/home/hatch/tools/pw/node_modules/playwright/index.mjs';
import fs from 'node:fs';

const OUT = '/tmp/demo-frames';
fs.mkdirSync(OUT, { recursive: true });
const URL = 'http://127.0.0.1:8892/demo-timeline.html?timeline=soccertrack-117093-real-cross-header-shot.json&lite=1';

const browser = await chromium.launch({ headless: true, args: ['--disable-gpu', '--use-angle=swiftshader', '--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const pageErrors = [];
page.on('pageerror', e => pageErrors.push(String(e).slice(0, 200)));
await page.route('**/*.fbx', route => route.abort());
await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => window.__demo && window.__demo.ready, null, { timeout: 120000 });
console.log('ready. clipErrors:', await page.evaluate(() => window.__demo.errors));
await page.addStyleTag({ content: '.err{display:none!important}' });
await page.evaluate(() => window.__demo.setPlaying(false));
await page.evaluate(() => window.__demo.seek(0));
await page.waitForTimeout(600);
// 155 frames, t = 0.0 .. 15.4
for (let i = 0; i <= 154; i++) {
  const t = i / 10;
  await page.evaluate(tt => window.__demo.seek(tt), t);
  await page.waitForTimeout(120);
  await page.screenshot({ path: `${OUT}/frame-${String(i).padStart(3, '0')}.png` });
  if (i % 25 === 0) console.log('shot', i, 't=', t);
}
console.log('pageErrors:', pageErrors.length, pageErrors.slice(0, 5));
await browser.close();
console.log('DONE frames in', OUT);

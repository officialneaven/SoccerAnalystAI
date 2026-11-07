// Capture 3D viewer frames (real SoccerTrack timeline) for Danny.
// FBX clips ABORTED on purpose: 39MB clips stall software rendering on
// this 2-CPU box; players render in GLB idle pose, stadium + positions
// + ball + labels + HUD are all real. No RAF stub (a stubbed-RAF
// variant failed to load in earlier tests; non-stub config works).
import { chromium } from '/home/hatch/tools/pw/node_modules/playwright/index.mjs';
import fs from 'node:fs';

const BASE = 'http://127.0.0.1:8892/demo-timeline.html?timeline=soccertrack-117093-real-cross-header-shot.json';
const OUT = '/home/hatch/workspace/your_files';
const SHOTS = [
  { t: 1.0, name: 'engine3d-frame-cross.jpg' },
  { t: 10.1, name: 'engine3d-frame-pass.jpg' },
  { t: 13.3, name: 'engine3d-frame-shot.jpg' },
];

const browser = await chromium.launch({ args: ['--disable-gpu', '--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
await page.route('**/*.fbx', (route) => route.abort());
await page.route('**/*.FBX', (route) => route.abort());
page.on('pageerror', (e) => console.log('PAGEERROR:', String(e).slice(0, 200)));
await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 120000 });
// Ready = scrub.max reflects the real timeline (1540), not the 10s default.
await page.waitForFunction(() => {
  const s = document.getElementById('scrub');
  return s && parseInt(s.max, 10) >= 1540;
}, { timeout: 180000 });
console.log('ready, scrub.max =', await page.evaluate(() => document.getElementById('scrub').max));
// Pause playback if playing (button shows "Tạm dừng" while playing).
const btnText = await page.evaluate(() => document.getElementById('btnPlay').textContent);
console.log('btnPlay before:', btnText);
if (btnText.includes('Tạm dừng')) await page.evaluate(() => document.getElementById('btnPlay').click());
for (const shot of SHOTS) {
  await page.evaluate((t) => {
    const scrub = document.getElementById('scrub');
    scrub.value = String(Math.round(t * 100));
    scrub.dispatchEvent(new Event('input', { bubbles: true }));
  }, shot.t);
  await page.waitForTimeout(12000); // software render needs time per frame
  const info = await page.evaluate(() => ({
    tlabel: document.getElementById('tlabel').textContent,
    event: document.getElementById('eventlabel').textContent,
    phase: document.getElementById('phaselabel').textContent,
  }));
  console.log('shot t=' + shot.t, JSON.stringify(info));
  await page.screenshot({ path: `${OUT}/${shot.name}`, type: 'jpeg', quality: 80, timeout: 120000 });
  console.log('saved', shot.name, fs.statSync(`${OUT}/${shot.name}`).size, 'bytes');
}
await browser.close();
console.log('DONE');

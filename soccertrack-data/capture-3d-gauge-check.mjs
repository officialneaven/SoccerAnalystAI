// Single-frame check after gauge resize (demo-timeline.html: gauge
// height 24px -> 16px = name height, width auto -> 40px). FBX aborted
// on purpose (same capture shortcut as before); players idle, gauge
// rendering is what is being verified.
import { chromium } from '/home/hatch/tools/pw/node_modules/playwright/index.mjs';
import fs from 'node:fs';

const BASE = 'http://127.0.0.1:8892/demo-timeline.html?timeline=soccertrack-117093-real-cross-header-shot.json';
const OUT = '/home/hatch/workspace/your_files/engine3d-frame-gauge-small.jpg';

const browser = await chromium.launch({ args: ['--disable-gpu', '--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
await page.route('**/*.fbx', (route) => route.abort());
await page.route('**/*.FBX', (route) => route.abort());
await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => {
  const s = document.getElementById('scrub');
  return s && parseInt(s.max, 10) >= 1540;
}, { timeout: 180000 });
const btnText = await page.evaluate(() => document.getElementById('btnPlay').textContent);
if (btnText.includes('Tạm dừng')) await page.evaluate(() => document.getElementById('btnPlay').click());
// Measured gauge box on a rendered label (proves CSS applied, not assumed).
const before = await page.evaluate(() => {
  const g = document.querySelector('.plabel img.gauge');
  const nm = document.querySelector('.plabel .nm');
  if (!g || !nm) return null;
  const gr = g.getBoundingClientRect(), nr = nm.getBoundingClientRect();
  return { gauge: [Math.round(gr.width), Math.round(gr.height)], name: [Math.round(nr.width), Math.round(nr.height)] };
});
console.log('label boxes (gauge vs name):', JSON.stringify(before));
await page.evaluate(() => {
  const scrub = document.getElementById('scrub');
  scrub.value = String(Math.round(13.3 * 100));
  scrub.dispatchEvent(new Event('input', { bubbles: true }));
});
await page.waitForTimeout(20000);
console.log('tlabel:', await page.evaluate(() => document.getElementById('tlabel').textContent));
await page.screenshot({ path: OUT, type: 'jpeg', quality: 80, timeout: 300000 });
console.log('saved', OUT, fs.statSync(OUT).size, 'bytes');
await browser.close();
console.log('DONE');

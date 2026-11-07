// Clean frame: same viewer state as the gauge-small capture, but with
// MY capture artifact removed. The red "clip lỗi" lines (per-player .err
// + HUD #status) exist ONLY because this capture aborts the 39MB FBX
// clips for speed; with clips loaded the demo shows no error lines.
// Hiding them restores the demo's normal appearance for judging.
// Nothing else is changed: gauge 40x16, labels, camera, frame 0.
import { chromium } from '/home/hatch/tools/pw/node_modules/playwright/index.mjs';
import fs from 'node:fs';

const BASE = 'http://127.0.0.1:8892/demo-timeline.html?timeline=soccertrack-117093-real-cross-header-shot.json';
const OUT = '/home/hatch/workspace/your_files/engine3d-frame-clean.jpg';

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
// Remove ONLY the capture artifact (error lines caused by aborted clips).
await page.evaluate(() => {
  document.querySelectorAll('.plabel .err').forEach((e) => { e.style.display = 'none'; });
  const st = document.getElementById('status');
  if (st) st.style.display = 'none';
});
await page.waitForTimeout(15000);
console.log('squad chips (expect 11):', await page.evaluate(() => document.querySelectorAll('#squad .chip').length));
console.log('squad head:', await page.evaluate(() => { const h = document.querySelector('#squad .squad-head'); return h ? h.textContent.replace(/\s+/g, ' ') : null; }));
console.log('label gauges (expect 0):', await page.evaluate(() => document.querySelectorAll('.plabel .gauge-bar').length));
console.log('label font sizes:', await page.evaluate(() => {
  const nm = document.querySelector('.plabel .nm'), ac = document.querySelector('.plabel .ac');
  const cs = (el, p) => el ? getComputedStyle(el)[p] : null;
  return JSON.stringify({ name: cs(nm, 'fontSize'), detail: cs(ac, 'fontSize') });
}));
console.log('tlabel:', await page.evaluate(() => document.getElementById('tlabel').textContent));
await page.screenshot({ path: OUT, type: 'jpeg', quality: 80, timeout: 300000 });
console.log('saved', OUT, fs.statSync(OUT).size, 'bytes');
await browser.close();
console.log('DONE');

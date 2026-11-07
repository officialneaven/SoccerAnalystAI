// Verify the 3 fixes on the SIM timeline: merged bottom bar (no more
// floating #ctrl), surname labels (not "MU_11_Sesko"), TV-like camera
// (0,20,36). Frame 0 only; FBX aborted (players idle, same caveat).
import { chromium } from '/home/hatch/tools/pw/node_modules/playwright/index.mjs';
import fs from 'node:fs';

const OUT = '/home/hatch/workspace/your_files/sim-frame-tv.jpg';
const browser = await chromium.launch({ args: ['--disable-gpu', '--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e).slice(0, 160)));
await page.route('**/*.fbx', (route) => route.abort());
await page.route('**/*.FBX', (route) => route.abort());
await page.goto('http://127.0.0.1:8892/demo-timeline.html?timeline=mu-ars-sim-seed42-1271.9-1331.9.json', { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => {
  const s = document.getElementById('scrub');
  return s && parseInt(s.max, 10) >= 6000;
}, { timeout: 180000 });
const btnText = await page.evaluate(() => document.getElementById('btnPlay').textContent);
if (btnText.includes('Tạm dừng')) await page.evaluate(() => document.getElementById('btnPlay').click());
await page.evaluate(() => {
  document.querySelectorAll('.plabel .err').forEach((e) => { e.style.display = 'none'; });
  const st = document.getElementById('status');
  if (st) st.style.display = 'none';
});
await page.waitForTimeout(15000);
console.log('labels sample:', await page.evaluate(() => [...document.querySelectorAll('.plabel .nm')].slice(0, 6).map((e) => e.textContent)));
console.log('squad chips:', await page.evaluate(() => [...document.querySelectorAll('#squad .chip .who')].map((e) => e.textContent)));
console.log('bottom exists:', await page.evaluate(() => !!document.getElementById('bottom')));
console.log('ctrl floating?', await page.evaluate(() => getComputedStyle(document.getElementById('ctrl')).position));
console.log('pageErrors:', errors.length, errors[0] || '');
await page.screenshot({ path: OUT, type: 'jpeg', quality: 80, timeout: 300000 });
console.log('saved', OUT, fs.statSync(OUT).size);
await browser.close();
console.log('DONE');

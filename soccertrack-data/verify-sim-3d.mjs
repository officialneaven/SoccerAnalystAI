// Verify the MU vs Arsenal SIM timeline in the 3D viewer + regression
// checks on the two existing timelines. FBX aborted on purpose (speed);
// players render idle — this verifies layout/warnings/squad, not anims.
import { chromium } from '/home/hatch/tools/pw/node_modules/playwright/index.mjs';
import fs from 'node:fs';

const OUT = '/home/hatch/workspace/your_files';
const browser = await chromium.launch({ args: ['--disable-gpu', '--no-sandbox'] });

async function loadCheck(label, url, minScrub) {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 160)));
  await page.route('**/*.fbx', (route) => route.abort());
  await page.route('**/*.FBX', (route) => route.abort());
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForFunction((m) => {
    const s = document.getElementById('scrub');
    return s && parseInt(s.max, 10) >= m;
  }, minScrub, { timeout: 180000 });
  const info = await page.evaluate(() => ({
    h1: document.querySelector('#hud h1')?.textContent || null,
    status: document.getElementById('status')?.textContent || null,
    warn: document.querySelector('#hud .warn')?.textContent || null,
    bodyHasSim: (document.body.innerText || '').includes('Mô phỏng'),
    chips: document.querySelectorAll('#squad .chip').length,
    posHeaders: [...document.querySelectorAll('#squad .chip .pos')].map((e) => e.textContent),
    scrubMax: document.getElementById('scrub').max,
  }));
  console.log('=== ' + label, JSON.stringify(info), 'pageErrors=' + errors.length, errors[0] || '');
  return { page, errors };
}

async function seek(page, t) {
  const set = async () => page.evaluate((v) => {
    const scrub = document.getElementById('scrub');
    scrub.value = String(Math.round(v * 100));
    scrub.dispatchEvent(new Event('input', { bubbles: true }));
  }, t);
  await set();
  await page.waitForTimeout(2000);
  await set(); // first seek after load does not stick (known demo bug)
  await page.waitForTimeout(12000);
  console.log('seek t=' + t, await page.evaluate(() => ({
    tlabel: document.getElementById('tlabel').textContent,
    event: document.getElementById('eventlabel').textContent,
  })));
}

// 1. SIM timeline
const sim = await loadCheck('SIM', 'http://127.0.0.1:8892/demo-timeline.html?timeline=mu-ars-sim-seed42-1271.9-1331.9.json', 6000);
const btnText = await sim.page.evaluate(() => document.getElementById('btnPlay').textContent);
if (btnText.includes('Tạm dừng')) await sim.page.evaluate(() => document.getElementById('btnPlay').click());
await seek(sim.page, 30.0);
await sim.page.screenshot({ path: `${OUT}/sim-mu-ars-frame-goal.jpg`, type: 'jpeg', quality: 80, timeout: 300000 });
console.log('saved sim-mu-ars-frame-goal.jpg', fs.statSync(`${OUT}/sim-mu-ars-frame-goal.jpg`).size);
await seek(sim.page, 0.0);
await sim.page.screenshot({ path: `${OUT}/sim-mu-ars-frame-start.jpg`, type: 'jpeg', quality: 80, timeout: 300000 });
console.log('saved sim-mu-ars-frame-start.jpg', fs.statSync(`${OUT}/sim-mu-ars-frame-start.jpg`).size);
await sim.page.close();

// 2. Regression: real tracking timeline
const real = await loadCheck('REAL', 'http://127.0.0.1:8892/demo-timeline.html?timeline=soccertrack-117093-real-cross-header-shot.json', 1540);
await real.page.close();

// 3. Regression: default sample timeline
const sample = await loadCheck('SAMPLE', 'http://127.0.0.1:8892/demo-timeline.html', 1000);
await sample.page.close();

await browser.close();
console.log('DONE');

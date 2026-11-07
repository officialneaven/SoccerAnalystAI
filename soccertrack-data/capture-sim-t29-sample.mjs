// Two jobs in one browser run:
// (1) sim timeline frame at t=29.0 (corner delivery, ball high — the
// closest exported frame to the goal, since t=30.0 is already kickoff
// reset after the goal); (2) sample timeline squad re-check with a
// PROPER wait (previous check read chips=0, likely evaluated before
// the squad builder ran).
import { chromium } from '/home/hatch/tools/pw/node_modules/playwright/index.mjs';
import fs from 'node:fs';

const OUT = '/home/hatch/workspace/your_files';
const browser = await chromium.launch({ args: ['--disable-gpu', '--no-sandbox'] });

// (1) sim t=29
{
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  await page.route('**/*.fbx', (route) => route.abort());
  await page.route('**/*.FBX', (route) => route.abort());
  await page.goto('http://127.0.0.1:8892/demo-timeline.html?timeline=mu-ars-sim-seed42-1271.9-1331.9.json', { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForFunction(() => {
    const s = document.getElementById('scrub');
    return s && parseInt(s.max, 10) >= 6000;
  }, { timeout: 180000 });
  const btnText = await page.evaluate(() => document.getElementById('btnPlay').textContent);
  if (btnText.includes('Tạm dừng')) await page.evaluate(() => document.getElementById('btnPlay').click());
  const set = async () => page.evaluate(() => {
    const scrub = document.getElementById('scrub');
    scrub.value = String(Math.round(29.0 * 100));
    scrub.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await set();
  await page.waitForTimeout(2000);
  await set();
  await page.waitForTimeout(12000);
  console.log('sim t=29:', await page.evaluate(() => ({
    tlabel: document.getElementById('tlabel').textContent,
    event: document.getElementById('eventlabel').textContent,
  })));
  await page.screenshot({ path: `${OUT}/sim-mu-ars-frame-corner29.jpg`, type: 'jpeg', quality: 80, timeout: 300000 });
  console.log('saved sim-mu-ars-frame-corner29.jpg', fs.statSync(`${OUT}/sim-mu-ars-frame-corner29.jpg`).size);
  await page.close();
}

// (2) sample squad re-check: wait until squad chips appear or 60s pass
{
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  await page.route('**/*.fbx', (route) => route.abort());
  await page.route('**/*.FBX', (route) => route.abort());
  await page.goto('http://127.0.0.1:8892/demo-timeline.html', { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForFunction(() => {
    const s = document.getElementById('scrub');
    return s && parseInt(s.max, 10) >= 1000;
  }, { timeout: 180000 });
  try {
    await page.waitForFunction(() => document.querySelectorAll('#squad .chip').length > 0, { timeout: 60000 });
  } catch { /* fall through to report */ }
  console.log('sample squad chips:', await page.evaluate(() => document.querySelectorAll('#squad .chip').length));
  console.log('sample status:', await page.evaluate(() => document.getElementById('status')?.textContent || null));
  console.log('sample warn:', await page.evaluate(() => document.querySelector('#hud .warn')?.textContent || null));
  await page.close();
}

await browser.close();
console.log('DONE');

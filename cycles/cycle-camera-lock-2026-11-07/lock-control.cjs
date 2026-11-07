// P13 lock control: same as lock-test2 TV leg but WITHOUT any drag.
// If the no-drag pair diffs by the same ~18% as the drag pair, the diff is
// entirely the TV lerp creep (lookAt target still converging at ~1fps
// SwiftShader), and the drag contributes zero.
const { chromium } = require('/home/hatch/tools/pw/node_modules/playwright');
const fs = require('fs');
const OUT = '/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-camera-lock-2026-11-07/checks';
const URL = 'http://127.0.0.1:8892/demo-timeline.html?timeline=mu-ars-full-seed8-l5c.json&lite=1';
const have = (n) => fs.existsSync(`${OUT}/${n}.png`);
async function shot(page, name, waitMs = 1500) {
  if (have(name)) { console.log(name, 'exists, skip'); return; }
  await page.waitForTimeout(waitMs);
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      await page.screenshot({ path: `${OUT}/${name}.png`, timeout: 180000 });
      console.log(name, 'saved (attempt', attempt + ')');
      return;
    } catch (e) {
      console.log(name, 'screenshot attempt', attempt, 'failed:', String(e).slice(0, 120));
      await page.waitForTimeout(10000);
    }
  }
  console.log(name, 'FAILED after 2 attempts');
}
(async () => {
  const browser = await chromium.launch({ args: ['--disable-gpu', '--disable-dev-shm-usage'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('pageerror', (e) => console.log('PAGEERROR:', String(e).slice(0, 200)));
  await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.waitForFunction(() => window.__demo?.ready === true, undefined, { timeout: 300000 });
  await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => x.textContent.includes('Tạm dừng')); if (b) b.click(); });
  await page.evaluate(() => { window.__demo.seek(41.4); });
  await page.waitForTimeout(20000); // same convergence wait as lock-test2 TV leg
  await shot(page, 'p13c-ctrl-tv-before');
  // NO drag — just the same 1.2s gap the drag pair had
  await shot(page, 'p13c-ctrl-tv-after', 1200);
  await browser.close().catch(() => {});
  console.log('LOCK CONTROL DONE');
})().catch((e) => { console.error('CTRL FAIL:', e); process.exit(1); });

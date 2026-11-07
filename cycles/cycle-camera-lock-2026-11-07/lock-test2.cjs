// P13 clean lock test (supplement to verify-p13-canonical.cjs).
// The first lock pixdiff (46.35%) was confounded: tv-desktop and
// lock-after came from different browser sessions with different
// camTargetX lerp histories, so the framing differed by lerp, not drag.
// This test shoots BEFORE and AFTER the drag in the SAME session:
//  (1) overhead — no lerp at all (camera/target fixed), the cleanest lock proof;
//  (2) TV at t=414 after a 20s convergence wait (lerp residual < ~0.1m even
//      at SwiftShader ~2fps: 0.92^40 frames), so any remaining diff is the drag.
// Drag is synthetic PointerEvents on the canvas (same OrbitControls
// onPointerDown guard, enabled===false -> return, as a real mouse drag).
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
async function drag(page) {
  await page.evaluate(() => {
    const cv = document.querySelector('#app canvas');
    const opts = (x, y) => ({ bubbles: true, cancelable: true, clientX: x, clientY: y, pointerId: 1, isPrimary: true });
    cv.dispatchEvent(new PointerEvent('pointerdown', opts(640, 360)));
    for (let i = 1; i <= 15; i++) cv.dispatchEvent(new PointerEvent('pointermove', opts(640 + (300 * i) / 15, 360 + (100 * i) / 15)));
    cv.dispatchEvent(new PointerEvent('pointerup', opts(940, 460)));
  });
  console.log('drag dispatched');
}
(async () => {
  const browser = await chromium.launch({ args: ['--disable-gpu', '--disable-dev-shm-usage'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('pageerror', (e) => console.log('PAGEERROR:', String(e).slice(0, 200)));
  await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.waitForFunction(() => window.__demo?.ready === true, undefined, { timeout: 300000 });
  await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => x.textContent.includes('Tạm dừng')); if (b) b.click(); });
  // (1) overhead lock
  await page.evaluate(() => { window.__demo.seek(41.4); });
  await page.waitForTimeout(2000);
  await page.evaluate(() => document.querySelector('[data-camview="overhead"]').click());
  await page.waitForTimeout(2000);
  await shot(page, 'p13c-lock-ov-before');
  await drag(page);
  await shot(page, 'p13c-lock-ov-after', 1200);
  // (2) TV lock after long convergence
  await page.evaluate(() => document.querySelector('[data-camview="tv"]').click());
  await page.evaluate(() => { window.__demo.seek(41.4); });
  await page.waitForTimeout(20000); // lerp converge even at ~2fps
  await shot(page, 'p13c-lock-tv-before');
  await drag(page);
  await shot(page, 'p13c-lock-tv-after', 1200);
  await browser.close().catch(() => {});
  console.log('LOCK TEST 2 DONE');
})().catch((e) => { console.error('LOCK2 FAIL:', e); process.exit(1); });

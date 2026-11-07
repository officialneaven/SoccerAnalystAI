// Mid-match frame of the live seed-8 deploy, for GRF visual comparison.
// Proven method: viewport 1280x720 + ?lite=1 + domcontentloaded + waitForFunction
// ready + plain screenshot, NO locator calls. Seek via window.__demo.seek
// (evaluate, not a locator); seek twice — first seek after load doesn't stick.
const { chromium } = require('/home/hatch/tools/pw/node_modules/playwright');
(async () => {
  const browser = await chromium.launch({ args: ['--disable-gpu', '--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await page.goto('http://127.0.0.1:8893/index.html?lite=1', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => window.__demo && window.__demo.ready, null, { timeout: 180000 });
  await page.evaluate(() => { window.__demo.seek(100); window.__demo.seek(100); });
  await page.waitForTimeout(3000);
  const t = await page.evaluate(() => window.__demo.getT());
  console.log('t =', t);
  await page.screenshot({ path: '/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-l5-velocity-2026-11-06/seed8-t100.png', timeout: 180000 });
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });

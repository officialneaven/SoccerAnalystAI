// Ball-visibility check for P12 (bigger ball + ring/glow + cyan marker).
// Desktop 1280x720 + mobile 390x844, both jumped to 10s before goal 1 (t=8:08).
// Proven method: ?lite=1 + domcontentloaded + waitForFunction ready + plain
// page.screenshot, NO locator calls (evaluate only).
const { chromium } = require('/home/hatch/tools/pw/node_modules/playwright');
(async () => {
  const browser = await chromium.launch({ args: ['--disable-gpu'] });
  for (const [name, w, h] of [['mobile', 390, 844], ['desktop', 1280, 720]]) {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    page.on('pageerror', (e) => console.log(`[${name} pageerror]`, String(e).slice(0, 200)));
    await page.goto('http://127.0.0.1:8893/index.html?lite=1', { waitUntil: 'domcontentloaded', timeout: 180000 });
    await page.waitForFunction(
      () => (document.getElementById('status')?.textContent || '').includes('Nhấn Phát'),
      { timeout: 180000 }
    );
    await page.evaluate(() => { document.querySelectorAll('#goals button')[0]?.click(); });
    await page.waitForTimeout(3000);
    const t = await page.evaluate(() => document.getElementById('tlabel')?.textContent);
    console.log(name, 'tlabel:', t);
    await page.screenshot({ path: `/home/hatch/workspace/SoccerAnalystAI/cloudflare-viewer/checks/p12-ball-${name}.png`, timeout: 600000 });
    console.log(name, 'saved');
    await page.close();
  }
  await browser.close();
})().catch((e) => { console.error('VERIFY FAIL:', e); process.exit(1); });

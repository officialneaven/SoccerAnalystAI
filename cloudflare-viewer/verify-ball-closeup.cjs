// Close-up check for P12 ball visuals: pause, seek to t=414 (ball near centre,
// organised_attack), wheel-zoom toward the pitch centre, screenshot.
// Proves the ball/ring/marker render. Method: ?lite=1 + domcontentloaded +
// waitForFunction ready + plain page.screenshot, NO locator calls (evaluate only).
const { chromium } = require('/home/hatch/tools/pw/node_modules/playwright');
(async () => {
  const browser = await chromium.launch({ args: ['--disable-gpu'] });
  for (const [name, w, h, wheels] of [['desktop', 1280, 720, 3], ['mobile-land', 844, 390, 2]]) {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    page.on('pageerror', (e) => console.log(`[${name} pageerror]`, String(e).slice(0, 200)));
    await page.goto('http://127.0.0.1:8893/index.html?lite=1', { waitUntil: 'domcontentloaded', timeout: 180000 });
    await page.waitForFunction(
      () => (document.getElementById('status')?.textContent || '').includes('Nhấn Phát'),
      { timeout: 180000 }
    );
    const t0 = await page.evaluate(() => {
      const btn = [...document.querySelectorAll('button')].find((b) => b.textContent.includes('Tạm dừng'));
      if (btn) btn.click();
      const s = document.getElementById('scrub');
      s.value = '41400';
      s.dispatchEvent(new Event('input', { bubbles: true }));
      return document.getElementById('tlabel')?.textContent;
    });
    console.log(name, 'tlabel after seek:', t0);
    await page.waitForTimeout(1500);
    await page.mouse.move(w / 2, h / 2);
    for (let i = 0; i < wheels; i++) {
      await page.mouse.wheel(0, -240);
      await page.waitForTimeout(400);
    }
    await page.waitForTimeout(1000);
    await page.screenshot({ path: `/home/hatch/workspace/SoccerAnalystAI/cloudflare-viewer/checks/p12-closeup-${name}.png`, timeout: 600000 });
    console.log(name, 'saved');
    await page.close();
  }
  await browser.close();
})().catch((e) => { console.error('VERIFY FAIL:', e); process.exit(1); });

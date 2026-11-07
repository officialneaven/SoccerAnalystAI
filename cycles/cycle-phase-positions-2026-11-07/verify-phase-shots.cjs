// Phase-position screenshots: 6 desktop + 1 mobile, seek via scrub DOM.
// Proven method: ?lite=1 + domcontentloaded + waitForFunction ready +
// plain page.screenshot, NO locator calls (evaluate only).
const { chromium } = require('/home/hatch/tools/pw/node_modules/playwright');
const SHOTS = [
  ['t036-desktop', 36, 1280, 720],
  ['t036-mobile', 36, 390, 844],
  ['t143-freeze', 143, 1280, 720],
  ['t4015-weirdest', 4015, 1280, 720],
  ['t1583-gk-ball', 1583, 1280, 720],
  ['t100-buildup', 100, 1280, 720],
  ['t4871-carrier-watch', 4871, 1280, 720],
];
(async () => {
  const browser = await chromium.launch({ args: ['--disable-gpu'] });
  for (const [name, t, w, h] of SHOTS) {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    page.on('pageerror', (e) => console.log(`[${name} pageerror]`, String(e).slice(0, 200)));
    await page.goto('http://127.0.0.1:8893/index.html?lite=1', { waitUntil: 'domcontentloaded', timeout: 180000 });
    await page.waitForFunction(
      () => (document.getElementById('status')?.textContent || '').includes('Nhấn Phát'),
      { timeout: 180000 }
    );
    const tlabel = await page.evaluate((tt) => {
      const btn = [...document.querySelectorAll('button')].find((b) => b.textContent.includes('Tạm dừng'));
      if (btn) btn.click();
      const s = document.getElementById('scrub');
      s.value = String(tt * 100);
      s.dispatchEvent(new Event('input', { bubbles: true }));
      return document.getElementById('tlabel')?.textContent;
    }, t);
    console.log(name, 'tlabel after seek:', tlabel);
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-phase-positions-2026-11-07/shots/${name}.png`, timeout: 600000 });
    console.log(name, 'saved');
    await page.close();
  }
  await browser.close();
})().catch((e) => { console.error('VERIFY FAIL:', e); process.exit(1); });

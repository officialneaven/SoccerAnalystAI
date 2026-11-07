// Local verification for L5c seed-8 deploy build (engine L5b + AMEND-D §1).
// Proven method: 1280x720 + ?lite=1 + domcontentloaded + waitForFunction ready
// + plain page.screenshot, NO locator calls (evaluate only).
const { chromium } = require('/home/hatch/tools/pw/node_modules/playwright');
(async () => {
  const browser = await chromium.launch({ args: ['--disable-gpu'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('pageerror', (e) => console.log('[pageerror]', String(e).slice(0, 200)));
  page.on('console', (m) => { if (m.type() === 'error') console.log('[console.error]', m.text().slice(0, 200)); });
  await page.goto('http://127.0.0.1:8893/index.html?lite=1', { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.waitForFunction(
    () => (document.getElementById('status')?.textContent || '').includes('Nhấn Phát'),
    { timeout: 180000 }
  );
  const checks = await page.evaluate(() => ({
    title: document.title,
    status: document.getElementById('status')?.textContent?.slice(0, 120),
    scorelabel: document.getElementById('scorelabel')?.textContent,
    tlabel: document.getElementById('tlabel')?.textContent,
    goalButtons: [...document.querySelectorAll('#goals button')].map((b) => b.textContent),
  }));
  console.log(JSON.stringify(checks, null, 2));
  await page.screenshot({ path: '/home/hatch/workspace/SoccerAnalystAI/cloudflare-viewer/checks/l5c-t0.png', timeout: 180000 });
  console.log('desktop t0 saved');
  // Jump to 10s before the first goal (Šeško 8:18) via the first goal button.
  await page.evaluate(() => { document.querySelectorAll('#goals button')[0]?.click(); });
  await page.waitForTimeout(3000);
  const tAfter = await page.evaluate(() => document.getElementById('tlabel')?.textContent);
  console.log('tlabel after goal-button click:', tAfter);
  await page.screenshot({ path: '/home/hatch/workspace/SoccerAnalystAI/cloudflare-viewer/checks/l5c-goal1.png', timeout: 180000 });
  console.log('desktop goal1 saved');
  await page.close();

  // Mobile 390x844
  const mob = await browser.newPage({ viewport: { width: 390, height: 844 } });
  mob.on('pageerror', (e) => console.log('[mob pageerror]', String(e).slice(0, 200)));
  await mob.goto('http://127.0.0.1:8893/index.html?lite=1', { waitUntil: 'domcontentloaded', timeout: 180000 });
  await mob.waitForFunction(
    () => (document.getElementById('status')?.textContent || '').includes('Nhấn Phát'),
    { timeout: 180000 }
  );
  await mob.screenshot({ path: '/home/hatch/workspace/SoccerAnalystAI/cloudflare-viewer/checks/l5c-t0-mobile.png', timeout: 180000 });
  console.log('mobile t0 saved');
  await browser.close();
})().catch((e) => { console.error('VERIFY FAIL:', e); process.exit(1); });

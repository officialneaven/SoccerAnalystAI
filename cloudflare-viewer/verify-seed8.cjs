// Local verification for seed-8 deploy build (run once, then delete server).
const { chromium } = require('/home/hatch/tools/pw/node_modules/playwright');
(async () => {
  const browser = await chromium.launch({ args: ['--disable-gpu'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('pageerror', (e) => console.log('[pageerror]', String(e).slice(0, 200)));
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
  await page.screenshot({ path: '/home/hatch/workspace/SoccerAnalystAI/cloudflare-viewer/checks/seed8-t0.png', timeout: 180000 });
  console.log('screenshot saved');
  await browser.close();
})().catch((e) => { console.error('VERIFY FAIL:', e); process.exit(1); });

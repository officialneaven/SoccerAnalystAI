import { chromium } from 'playwright';

const url = 'file:///home/hatch/workspace/your_files/learning-watcher-dashboard.html';
const out = '/home/hatch/workspace/SoccerAnalystAI/learning-watcher/shots';

const browser = await chromium.launch({ headless: true });
for (const [name, w, h] of [['desktop', 1280, 720], ['mobile', 390, 844]]) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${out}/dashboard-${name}-top.png` });
  // Full page (dashboard is long)
  await page.screenshot({ path: `${out}/dashboard-${name}-full.png`, fullPage: true });
  console.log(name, 'done');
  await page.close();
}
await browser.close();
console.log('OK');

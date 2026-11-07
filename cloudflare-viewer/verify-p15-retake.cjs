// Retake the 2 AFTER tv-194 shots with the FIXED build (the first run used
// the pre-fix build where the dNext guard misfired at 194.5).
const { chromium } = require('/home/hatch/tools/pw/node_modules/playwright');
const fs = require('fs');
const OUT = '/home/hatch/workspace/SoccerAnalystAI/cloudflare-viewer/checks';
async function shot(page, name, waitMs = 1500) {
  await page.waitForTimeout(waitMs);
  try {
    const session = await page.context().newCDPSession(page);
    const cap = session.send('Page.captureScreenshot', { format: 'png', fromSurface: false });
    const { data } = await Promise.race([cap, new Promise((_, rej) => setTimeout(() => rej(new Error('cdp timeout 60s')), 60000))]);
    fs.writeFileSync(`${OUT}/${name}.png`, Buffer.from(data, 'base64'));
    console.log(name, 'saved (cdp)');
  } catch (e) {
    console.log(name, 'cdp failed, fallback normal:', String(e).slice(0, 120));
    await page.screenshot({ path: `${OUT}/${name}.png`, timeout: 600000 });
    console.log(name, 'saved');
  }
}
(async () => {
  const browser = await chromium.launch({ args: ['--disable-gpu'] });
  for (const [w, h, name] of [[1280, 720, 'p15-after-tv-194-desktop'], [844, 390, 'p15-after-tv-194-mobile']]) {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    await page.goto('http://127.0.0.1:8893/index.html?lite=1', { waitUntil: 'domcontentloaded', timeout: 180000 });
    await page.waitForFunction(() => (document.getElementById('status')?.textContent || '').includes('Nhấn Phát'), undefined, { timeout: 300000 });
    await page.evaluate(() => { window.__demo.setPlaying(false); window.__demo.seek(194.5); });
    await shot(page, name);
    await page.close().catch(() => {});
  }
  await browser.close().catch(() => {});
  console.log('RETAKE DONE');
})().catch((e) => { console.error('FAIL:', e); process.exit(1); });

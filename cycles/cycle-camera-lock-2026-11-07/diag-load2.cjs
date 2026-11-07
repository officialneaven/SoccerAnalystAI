// Diag v2: small viewport + pause inside waitForFunction (earliest moment).
const { chromium } = require('/home/hatch/tools/pw/node_modules/playwright');
(async () => {
  const browser = await chromium.launch({ args: ['--disable-gpu', '--disable-dev-shm-usage'] });
  for (const [label, url] of [
    ['new-8896', 'http://127.0.0.1:8896/demo-timeline.html?timeline=mu-ars-full-seed8-l5c.json&lite=1'],
  ]) {
    const page = await browser.newPage({ viewport: { width: 800, height: 450 } });
    page.on('pageerror', (e) => console.log(`[${label} pageerror]`, String(e).slice(0, 300)));
    try {
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 120000 });
      console.log(`[${label}] goto OK`);
      await page.waitForFunction(() => {
        if (window.__demo && window.__demo.ready) { window.__demo.setPlaying(false); return true; }
        return false;
      }, undefined, { timeout: 180000 });
      console.log(`[${label}] READY+PAUSED OK`);
      const st = await page.evaluate(() => ({ t: window.__demo.getT(), hasInterp: typeof window.__demo.getInterpAt }));
      console.log(`[${label}] state:`, JSON.stringify(st));
      const r = await page.evaluate(() => window.__demo.getInterpAt(193.5));
      console.log(`[${label}] Amad@193.5:`, JSON.stringify(r.players['MU_10_Amad']));
      console.log(`[${label}] ball@193.5:`, JSON.stringify(r.ball));
    } catch (e) {
      console.log(`[${label}] FAILED:`, String(e).split('\n')[0]);
    }
    await page.close().catch(() => {});
  }
  await browser.close().catch(() => {});
  console.log('DIAG2 DONE');
})().catch((e) => { console.error('DIAG2 FAIL:', e); process.exit(1); });

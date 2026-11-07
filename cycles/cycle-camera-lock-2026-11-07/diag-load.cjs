// Diag: does the canonical page load at all? Backup (pre-P15, 8897) vs
// new (post-P15, 8896). Short waits, logs console/pageerror/ready.
const { chromium } = require('/home/hatch/tools/pw/node_modules/playwright');
(async () => {
  const browser = await chromium.launch({ args: ['--disable-gpu', '--disable-dev-shm-usage'] });
  for (const [label, url] of [
    ['backup-8897', 'http://127.0.0.1:8897/demo-timeline.html?timeline=mu-ars-full-seed8-l5c.json&lite=1'],
    ['new-8896', 'http://127.0.0.1:8896/demo-timeline.html?timeline=mu-ars-full-seed8-l5c.json&lite=1'],
  ]) {
    const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
    page.on('pageerror', (e) => console.log(`[${label} pageerror]`, String(e).slice(0, 300)));
    page.on('console', (m) => { if (m.type() === 'error') console.log(`[${label} console.error]`, m.text().slice(0, 200)); });
    try {
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 120000 });
      console.log(`[${label}] goto OK`);
      await page.waitForFunction(() => window.__demo && window.__demo.ready && (window.__demo.setPlaying(false), true), undefined, { timeout: 120000 });
      console.log(`[${label}] READY OK`);
      const st = await page.evaluate(() => ({ t: window.__demo.getT(), hasInterp: typeof window.__demo.getInterpAt, status: document.getElementById('status').textContent.slice(0, 80) }));
      console.log(`[${label}] state:`, JSON.stringify(st));
    } catch (e) {
      console.log(`[${label}] FAILED:`, String(e).split('\n')[0]);
    }
    await page.close().catch(() => {});
  }
  await browser.close().catch(() => {});
  console.log('DIAG DONE');
})().catch((e) => { console.error('DIAG FAIL:', e); process.exit(1); });

// Diagnostic probe: sample status text + console while canonical loads.
const { chromium } = require('/home/hatch/tools/pw/node_modules/playwright');
(async () => {
  const browser = await chromium.launch({ args: ['--disable-gpu', '--disable-dev-shm-usage'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('pageerror', (e) => console.log('[pageerror]', String(e).slice(0, 300)));
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log('[console.' + m.type() + ']', String(m.text()).slice(0, 300)); });
  page.on('requestfailed', (r) => console.log('[reqfail]', r.url().slice(0, 120), r.failure()?.errorText));
  await page.goto('http://127.0.0.1:8892/demo-timeline.html?timeline=mu-ars-full-seed8-l5c.json&lite=1', { waitUntil: 'domcontentloaded', timeout: 180000 });
  for (let i = 0; i < 24; i++) {
    await page.waitForTimeout(10000);
    const s = await page.evaluate(() => ({
      status: document.getElementById('status')?.textContent,
      ready: window.__demo?.ready,
      t: window.__demo?.getT?.(),
      errs: window.__demo?.errors,
    })).catch((e) => ({ evalFail: String(e).slice(0, 120) }));
    console.log(`t+${(i + 1) * 10}s`, JSON.stringify(s));
    if (s.ready) break;
  }
  await browser.close().catch(() => {});
})().catch((e) => { console.error('PROBE FAIL:', e); process.exit(1); });

#!/usr/bin/env node
// Debug: load the pose-v1 viewer once, dump console/pageerror/status.
const { chromium } = require('/home/hatch/tools/pw/node_modules/playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('pageerror', (e) => console.log('PAGEERROR:', e.message.split('\n')[0]));
  page.on('console', (m) => console.log('CONSOLE[' + m.type() + ']:', m.text().slice(0, 300)));
  page.on('requestfailed', (r) => console.log('REQFAIL:', r.url().slice(0, 120), r.failure() && r.failure().errorText));
  await page.goto('http://127.0.0.1:8893/?lite=1', { waitUntil: 'domcontentloaded', timeout: 60000 });
  for (let i = 0; i < 6; i++) {
    await page.waitForTimeout(5000);
    const s = await page.evaluate(() => ({
      status: document.getElementById('status') ? document.getElementById('status').textContent : 'NO-STATUS-EL',
      ready: !!(window.__demo && window.__demo.ready),
      demoErrors: window.__demo ? window.__demo.errors : 'no-demo',
      clips: window.__demo ? window.__demo.getClipCache() : 'no-demo',
    }));
    console.log(`t=${(i + 1) * 5}s`, JSON.stringify(s));
    if (s.ready) break;
  }
  await browser.close();
})().catch((e) => { console.error('FATAL', e.message); process.exit(1); });

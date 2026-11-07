#!/usr/bin/env node
// Measure: page load, rAF fps over 10s, seek time, single screenshot time.
// Progress appended to a file (stdout is block-buffered when piped).
const { chromium } = require('/home/hatch/tools/pw/node_modules/playwright');
const fs = require('fs');
const LOG = '/tmp/timing-pose-v1.log';
const t0 = Date.now();
const log = (m) => { const s = `+${((Date.now() - t0) / 1000).toFixed(1)}s ${m}\n`; fs.appendFileSync(LOG, s); };
fs.writeFileSync(LOG, '');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('pageerror', (e) => log('PAGEERROR: ' + e.message.split('\n')[0]));
  await page.goto('http://127.0.0.1:8893/?lite=1', { waitUntil: 'domcontentloaded', timeout: 60000 });
  log('goto done');
  await page.waitForFunction(
    () => window.__demo && window.__demo.ready && document.getElementById('status').textContent.includes('Nhấn Phát'),
    undefined, { timeout: 120000 });
  log('ready');
  // rAF fps over 10s (playing, then paused)
  const fps = await page.evaluate(() => new Promise((res) => {
    let n = 0; const start = performance.now();
    const tick = () => { n++; if (performance.now() - start < 10000) requestAnimationFrame(tick); else res((n / 10).toFixed(2)); };
    requestAnimationFrame(tick);
  }));
  log('rAF fps (playing): ' + fps);
  await page.evaluate(() => window.__demo.setPlaying(false));
  const fps2 = await page.evaluate(() => new Promise((res) => {
    let n = 0; const start = performance.now();
    const tick = () => { n++; if (performance.now() - start < 10000) requestAnimationFrame(tick); else res((n / 10).toFixed(2)); };
    requestAnimationFrame(tick);
  }));
  log('rAF fps (paused): ' + fps2);
  const s0 = Date.now();
  await page.evaluate(() => { const b = document.querySelector('[data-camview="closeup"]'); if (b) b.click(); });
  await page.evaluate(() => window.__demo.seek(390.6));
  log(`seek done (${((Date.now() - s0) / 1000).toFixed(1)}s)`);
  await page.waitForTimeout(700);
  const pose = await page.evaluate(() => window.__demo.getPose('MU_4_Yoro'));
  log('getPose Yoro: ' + JSON.stringify(pose));
  const sh0 = Date.now();
  await page.screenshot({ path: '/tmp/timing-slide2.png', timeout: 600000 });
  log(`screenshot done (${((Date.now() - sh0) / 1000).toFixed(1)}s)`);
  await browser.close();
  log('closed');
})().catch((e) => { log('FATAL ' + e.message); process.exit(1); });

#!/usr/bin/env node
// Lean timing: load -> ready -> seek -> ONE screenshot. File logging.
const { chromium } = require('/home/hatch/tools/pw/node_modules/playwright');
const fs = require('fs');
const LOG = '/tmp/timing2-pose-v1.log';
const t0 = Date.now();
const log = (m) => { fs.appendFileSync(LOG, `+${((Date.now() - t0) / 1000).toFixed(1)}s ${m}\n`); };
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
  await page.evaluate(() => window.__demo.setPlaying(false));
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

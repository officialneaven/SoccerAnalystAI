#!/usr/bin/env node
// Diagnose which evaluate hangs: race each against a 20s timer.
const { chromium } = require('/home/hatch/tools/pw/node_modules/playwright');
const fs = require('fs');
const LOG = '/tmp/timing3-pose-v1.log';
const t0 = Date.now();
const log = (m) => { fs.appendFileSync(LOG, `+${((Date.now() - t0) / 1000).toFixed(1)}s ${m}\n`); };
fs.writeFileSync(LOG, '');
const race = (p, ms, name) => Promise.race([p.then(() => name + ' OK'), new Promise((r) => setTimeout(() => r(name + ' TIMEOUT'), ms))]);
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
  log(await race(page.evaluate(() => window.__demo.setPlaying(false)), 20000, 'setPlaying'));
  log(await race(page.evaluate(() => { const b = document.querySelector('[data-camview="closeup"]'); if (b) b.click(); return 'clicked'; }), 20000, 'click-closeup'));
  log(await race(page.evaluate(() => window.__demo.seek(390.6)), 20000, 'seek'));
  log(await race(page.evaluate(() => window.__demo.getPose('MU_4_Yoro')), 20000, 'getPose'));
  log(await race(page.evaluate(() => window.__demo.getT()), 20000, 'getT'));
  await browser.close();
  log('closed');
})().catch((e) => { log('FATAL ' + e.message); process.exit(1); });

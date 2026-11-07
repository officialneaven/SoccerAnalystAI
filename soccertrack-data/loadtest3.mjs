// Load test v3: RAF stubbed (software render loop starves evaluate otherwise).
// Verifies JS logic only: loads, seeks, null-ball handling, no page errors.
// Rendering pixels are NOT verified here (unchanged render loop; screenshots
// were verified for the demo in the earlier session).
import { chromium } from '/home/hatch/tools/pw/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const LOG = '/tmp/loadtest3.log';
const log = (s) => { fs.appendFileSync(LOG, s + '\n'); console.log(s); };
const BASE = 'http://127.0.0.1:8892/demo-timeline.html';

async function ev(page, fn, arg) {
  try { return { ok: true, v: await page.evaluate(fn, arg, { timeout: 60000 }) }; }
  catch (e) { return { ok: false, err: String(e).slice(0, 200) }; }
}

async function testPage(page, url, label, seeks) {
  log(`=== ${label}: ${url}`);
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
  log(`[${label}] goto done`);
  let ready = false;
  try {
    await page.waitForFunction(() => window.__demo && window.__demo.ready, null, { timeout: 300000 });
    ready = true;
  } catch { log(`[${label}] READY TIMEOUT (300s)`); }
  log(`[${label}] ready=${ready}`);
  if (!ready) return false;
  const info = await ev(page, () => ({
    status: document.getElementById('status').textContent,
    warn: document.querySelector('.warn')?.textContent?.slice(0, 160),
    syncnote: document.getElementById('syncnote')?.textContent?.slice(0, 120),
    clipErrors: window.__demo.errors,
  }));
  log(`[${label}] info ok=${info.ok} ${info.ok ? JSON.stringify(info.v) : info.err}`);
  let ok = true;
  for (const t of seeks) {
    const r = await ev(page, (tt) => {
      window.__demo.seek(tt);
      const bs = window.__demo.getBallSync();
      return { t: window.__demo.getT(), sync: bs, syncnote: document.getElementById('syncnote')?.textContent?.slice(0, 110) };
    }, t);
    if (r.ok) log(`[${label}] seek ${t} -> t=${r.v.t} sync=${JSON.stringify(r.v.sync)} note=${r.v.syncnote}`);
    else { log(`[${label}] seek ${t} ERROR: ${r.err}`); ok = false; }
  }
  const errs = await ev(page, () => window.__errors || []);
  log(`[${label}] pageErrors=${errs.ok ? errs.v.length + ' ' + errs.v.slice(0, 5).join(' | ') : errs.err}`);
  return ok;
}

fs.writeFileSync(LOG, 'loadtest3 start ' + new Date().toISOString() + '\n');
const browser = await chromium.launch({ args: ['--disable-gpu', '--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
await page.addInitScript(() => { window.requestAnimationFrame = () => 0; });
page.on('pageerror', (e) => log(`[pageerror] ${String(e).slice(0, 300)}`));
const r1 = await testPage(page, BASE, 'default-sample', [0, 5, 10]);
const r2 = await testPage(page, BASE + '?timeline=soccertrack-117093-real-cross-header-shot.json', 'real-soccertrack', [0, 1.0, 2.9, 7.4, 13.3, 14.3, 15.4]);
log(`SUMMARY default=${r1} real=${r2}`);
await browser.close();
log('DONE');

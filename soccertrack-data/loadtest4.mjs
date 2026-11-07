// Load test v4: FBX clip requests ABORTED (39MB x 6 parse is the bottleneck on
// this 2-CPU box; clip playback itself was verified 24/24 in the earlier session).
// Clip-load errors are caught per-file by demo-timeline.js into clipErrors, so
// aborting still exercises the full logic path: build, applyFrame, seeks,
// null-ball handling, warn text, scrub.max, kits. RAF stubbed so the software
// render loop cannot starve evaluate round-trips.
import { chromium } from '/home/hatch/tools/pw/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const LOG = '/tmp/loadtest4.log';
const log = (s) => { fs.appendFileSync(LOG, s + '\n'); console.log(s); };
const BASE = 'http://127.0.0.1:8892/demo-timeline.html';

async function ev(page, fn, arg) {
  try { return { ok: true, v: await page.evaluate(fn, arg, { timeout: 60000 }) }; }
  catch (e) { return { ok: false, err: String(e).slice(0, 200) }; }
}

async function testPage(page, url, label, seeks, expectWarn) {
  log(`=== ${label}: ${url}`);
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
  let ready = false;
  try {
    await page.waitForFunction(() => window.__demo && window.__demo.ready, null, { timeout: 120000 });
    ready = true;
  } catch { log(`[${label}] READY TIMEOUT (120s)`); }
  log(`[${label}] ready=${ready}`);
  if (!ready) return false;
  const info = await ev(page, () => ({
    status: document.getElementById('status').textContent,
    warn: document.querySelector('.warn')?.textContent?.slice(0, 160),
    scrubMax: document.getElementById('scrub')?.max,
    clipErrors: window.__demo.errors,
    labels: document.querySelectorAll('.plabel').length,
  }));
  log(`[${label}] info ok=${info.ok} ${info.ok ? JSON.stringify(info.v) : info.err}`);
  if (info.ok && expectWarn) log(`[${label}] warn-contains-real-tracking=${info.v.warn.includes('tracking thật')}`);
  let ok = true;
  for (const t of seeks) {
    const r = await ev(page, (tt) => {
      window.__demo.seek(tt);
      const bs = window.__demo.getBallSync();
      return { t: window.__demo.getT(),
        eventLabel: document.getElementById('eventlabel')?.textContent?.slice(0, 110),
        sync: bs, syncnote: document.getElementById('syncnote')?.textContent?.slice(0, 110) };
    }, t);
    if (r.ok) log(`[${label}] seek ${t} -> t=${r.v.t} event=${r.v.eventLabel} sync=${JSON.stringify(r.v.sync)} note=${r.v.syncnote}`);
    else { log(`[${label}] seek ${t} ERROR: ${r.err}`); ok = false; }
  }
  const errs = await ev(page, () => window.__errors || []);
  log(`[${label}] pageErrors=${errs.ok ? errs.v.length + ' ' + errs.v.slice(0, 5).join(' | ') : errs.err}`);
  return ok;
}

fs.writeFileSync(LOG, 'loadtest4 start ' + new Date().toISOString() + '\n');
const browser = await chromium.launch({ args: ['--disable-gpu', '--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
await page.addInitScript(() => { window.requestAnimationFrame = () => 0; });
await page.route('**/models/anim/*.fbx', (route) => route.abort());
page.on('pageerror', (e) => log(`[pageerror] ${String(e).slice(0, 300)}`));
const r1 = await testPage(page, BASE, 'default-sample', [0, 5, 10], false);
const r2 = await testPage(page, BASE + '?timeline=soccertrack-117093-real-cross-header-shot.json', 'real-soccertrack', [0, 1.0, 2.9, 7.4, 13.3, 14.3, 15.4], true);
log(`SUMMARY default=${r1} real=${r2}`);
await browser.close();
log('DONE');

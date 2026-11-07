// Lean load test v2: file logging (no pipe buffering), NO screenshots.
// Tests: (1) default sample unchanged, (2) real SoccerTrack timeline incl. ball-null seeks.
import { chromium } from '/home/hatch/tools/pw/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const LOG = '/tmp/loadtest2.log';
const log = (s) => { fs.appendFileSync(LOG, s + '\n'); console.log(s); };
const BASE = 'http://127.0.0.1:8892/demo-timeline.html';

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
  const info = await page.evaluate(() => ({
    status: document.getElementById('status').textContent,
    warn: document.querySelector('.warn')?.textContent?.slice(0, 120),
    players: document.querySelectorAll('.player').length,
    ballVisible: window.__demo.ballMesh ? window.__demo.ballMesh.visible : 'n/a',
  }));
  log(`[${label}] status=${info.status} | players=${info.players} | warn=${info.warn}`);
  let ok = true;
  for (const t of seeks) {
    try {
      const r = await page.evaluate((tt) => {
        window.__demo.seek(tt);
        const f = window.__demo.curFrame;
        return { t: f.t, phase: f.phase, ball: f.ball, ballKnown: f.ballKnown,
                 anims: f.players.slice(0, 3).map(p => p.id + ':' + p.anim).join(',') };
      }, t);
      log(`[${label}] seek ${t} -> t=${r.t} phase=${r.phase} ball=${r.ball ? JSON.stringify(r.ball) : 'null'} known=${r.ballKnown} anims=${r.anims}`);
    } catch (e) { log(`[${label}] seek ${t} ERROR: ${String(e).slice(0, 200)}`); ok = false; }
  }
  const errs = await page.evaluate(() => window.__errors || []);
  log(`[${label}] pageErrors=${errs.length} ${errs.slice(0, 5).join(' | ')}`);
  return ok;
}

fs.writeFileSync(LOG, 'loadtest2 start ' + new Date().toISOString() + '\n');
const browser = await chromium.launch({ args: ['--disable-gpu', '--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
page.on('pageerror', (e) => log(`[pageerror] ${String(e).slice(0, 300)}`));
const r1 = await testPage(page, BASE, 'default-sample', [0, 5, 10]);
const r2 = await testPage(page, BASE + '?timeline=soccertrack-117093-real-cross-header-shot.json', 'real-soccertrack', [0, 1.0, 2.9, 7.4, 13.3, 14.3, 15.4]);
log(`SUMMARY default=${r1} real=${r2}`);
await browser.close();
log('DONE');

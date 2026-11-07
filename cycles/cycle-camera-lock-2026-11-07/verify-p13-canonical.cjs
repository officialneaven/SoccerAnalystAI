// P13 canonical sync verify — adapted from cloudflare-viewer/verify-camlock.cjs
// Serves viewer-3d (not deploy public) on 8892, loads demo-timeline.html
// with the L5c seed-8 full timeline (same file the deploy build uses).
// 3 views x (desktop 1280x720 + mobile-land 844x390), drag lock test
// (desktop), close-up ball-centred test at 2 times (t=414, t=490),
// TV pan-follow test (t=414 vs t=490). Writes shots + measurements JSON.
const { chromium } = require('/home/hatch/tools/pw/node_modules/playwright');
const fs = require('fs');
const OUT = '/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-camera-lock-2026-11-07/checks';
fs.mkdirSync(OUT, { recursive: true });
const URL = 'http://127.0.0.1:8892/demo-timeline.html?timeline=mu-ars-full-seed8-l5c.json&lite=1';
const have = (n) => fs.existsSync(`${OUT}/${n}.png`);
const results = { url: URL, pageerrors: [], shots: {} };
async function shot(page, name, waitMs = 1500) {
  if (have(name)) { console.log(name, 'exists, skip'); return; }
  await page.waitForTimeout(waitMs);
  // NOTE: no CDP Page.captureScreenshot here — under SwiftShader the
  // fromSurface:false capture hangs (60s timeout, then the pending promise
  // stalls later CDP calls; observed 10+ min hang after the first shot).
  // Plain page.screenshot with a bounded timeout + one retry is reliable.
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      await page.screenshot({ path: `${OUT}/${name}.png`, timeout: 180000 });
      console.log(name, 'saved (attempt', attempt + ')');
      return;
    } catch (e) {
      console.log(name, 'screenshot attempt', attempt, 'failed:', String(e).slice(0, 120));
      await page.waitForTimeout(10000);
    }
  }
  console.log(name, 'FAILED after 2 attempts');
}
async function seekTo(page, t) {
  // t = CONTENT time (frame t) as in the handover (414s = 6:54, 490s = 8:10).
  // Canonical seek/playback indexes frames as round(curT * 10) — correct
  // for the 10fps sample timeline (101 frames, t step 0.1) but 10x too far
  // for the 1fps L5c timeline (5401 frames, t step 1; deploy injects
  // applyFrameAt which indexes round(t) instead). So seek curT = t/10 to
  // display frame t. The scrub cannot do this (max 1000) — use __demo.seek.
  const tl = await page.evaluate((tt) => {
    window.__demo.seek(tt / 10);
    return document.getElementById('tlabel')?.textContent;
  }, t);
  console.log('seek content', t, '->', tl);
  return tl;
}
async function setView(page, v) {
  const active = await page.evaluate((vv) => {
    document.querySelector(`[data-camview="${vv}"]`)?.click();
    return [...document.querySelectorAll('[data-camview]')].map((b) => b.dataset.camview + ':' + b.classList.contains('active')).join(' ');
  }, v);
  console.log('view', v, '->', active);
  return active;
}
async function state(page, tag) {
  const s = await page.evaluate(() => ({
    tlabel: document.getElementById('tlabel')?.textContent,
    event: document.getElementById('eventlabel')?.textContent,
    camviews: [...document.querySelectorAll('[data-camview]')].map((b) => b.dataset.camview + ':' + b.classList.contains('active')).join(' '),
    ready: window.__demo?.ready,
    t: window.__demo?.getT?.(),
  }));
  results.shots[tag] = s;
  console.log(tag, JSON.stringify(s));
  return s;
}
async function openPage(browser, w, h, tag) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  page.on('pageerror', (e) => { console.log(`[${tag} pageerror]`, String(e).slice(0, 200)); results.pageerrors.push(tag + ': ' + String(e).slice(0, 200)); });
  await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 180000 });
  // NOTE: do NOT wait for status 'Nhấn Phát' — canonical sets status
  // 'Lỗi clip: ...' when the 2 missing sk.* anims 404 (pre-existing gap),
  // even though the page is ready. __demo.ready is the true signal.
  await page.waitForFunction(() => window.__demo?.ready === true, undefined, { timeout: 300000 });
  await page.evaluate(() => {
    const btn = [...document.querySelectorAll('button')].find((b) => b.textContent.includes('Tạm dừng'));
    if (btn) btn.click();
  });
  return page;
}
(async () => {
  const browser = await chromium.launch({ args: ['--disable-gpu', '--disable-dev-shm-usage'] });
  const DESKTOP_SHOTS = ['p13c-tv-desktop', 'p13c-lock-after-desktop', 'p13c-overhead-desktop', 'p13c-closeup-desktop', 'p13c-closeup-t490-desktop', 'p13c-tv-t490-desktop'];
  const MOBILE_SHOTS = ['p13c-tv-mobile', 'p13c-overhead-mobile', 'p13c-closeup-mobile', 'p13c-closeup-t490-mobile'];
  if (!DESKTOP_SHOTS.every(have)) {
    try {
      const page = await openPage(browser, 1280, 720, 'desktop');
      try {
        await seekTo(page, 414);
        await page.waitForTimeout(2000); // let TV lerp converge (0.08/frame)
        await state(page, 'tv-414');
        await shot(page, 'p13c-tv-desktop');
        await setView(page, 'overhead');
        await state(page, 'overhead-414');
        await shot(page, 'p13c-overhead-desktop');
        await setView(page, 'closeup');
        await state(page, 'closeup-414');
        await shot(page, 'p13c-closeup-desktop');
        await seekTo(page, 490);
        await page.waitForTimeout(1500);
        await state(page, 'closeup-490');
        await shot(page, 'p13c-closeup-t490-desktop');
        await setView(page, 'tv');
        await page.waitForTimeout(4000); // TV lerp to clamp 35 needs ~1s+
        await state(page, 'tv-490');
        await shot(page, 'p13c-tv-t490-desktop', 1000);
        // Lock test LAST (a hang here must not block the other shots):
        // back to TV t=414, then a synthetic drag on the canvas.
        // Synthetic PointerEvents hit the same OrbitControls onPointerDown
        // guard (enabled===false -> return) as a real mouse drag, without
        // Playwright mouse round-trips that hung in run 5.
        await setView(page, 'tv');
        await seekTo(page, 414);
        await page.waitForTimeout(2000);
        await page.evaluate(() => {
          const cv = document.querySelector('#app canvas');
          const opts = (x, y) => ({ bubbles: true, cancelable: true, clientX: x, clientY: y, pointerId: 1, isPrimary: true });
          cv.dispatchEvent(new PointerEvent('pointerdown', opts(640, 360)));
          for (let i = 1; i <= 15; i++) cv.dispatchEvent(new PointerEvent('pointermove', opts(640 + (300 * i) / 15, 360 + (100 * i) / 15)));
          cv.dispatchEvent(new PointerEvent('pointerup', opts(940, 460)));
        });
        await state(page, 'lock-after');
        await shot(page, 'p13c-lock-after-desktop', 1200);
      } catch (e) { console.error('DESKTOP BLOCK FAIL:', String(e).slice(0, 300)); }
      await page.close().catch(() => {});
    } catch (e) { console.error('DESKTOP OPEN FAIL:', String(e).slice(0, 300)); }
  } else { console.log('desktop shots all exist, skip'); }
  if (!MOBILE_SHOTS.every(have)) {
    try {
      const page = await openPage(browser, 844, 390, 'mobile');
      try {
        await seekTo(page, 414);
        await page.waitForTimeout(2000);
        await state(page, 'tv-414-mobile');
        await shot(page, 'p13c-tv-mobile');
        await setView(page, 'overhead');
        await state(page, 'overhead-414-mobile');
        await shot(page, 'p13c-overhead-mobile');
        await setView(page, 'closeup');
        await state(page, 'closeup-414-mobile');
        await shot(page, 'p13c-closeup-mobile');
        await seekTo(page, 490);
        await page.waitForTimeout(1500);
        await state(page, 'closeup-490-mobile');
        await shot(page, 'p13c-closeup-t490-mobile');
      } catch (e) { console.error('MOBILE BLOCK FAIL:', String(e).slice(0, 300)); }
      await page.close().catch(() => {});
    } catch (e) { console.error('MOBILE OPEN FAIL:', String(e).slice(0, 300)); }
  } else { console.log('mobile shots all exist, skip'); }
  await browser.close().catch(() => {});
  fs.writeFileSync(`${OUT}/verify-p13-canonical.json`, JSON.stringify(results, null, 2));
  const missing = [...DESKTOP_SHOTS, ...MOBILE_SHOTS].filter((n) => !have(n));
  console.log(missing.length ? `MISSING: ${missing.join(', ')}` : 'ALL 10 SHOTS DONE');
  console.log('pageerrors:', results.pageerrors.length);
})().catch((e) => { console.error('VERIFY FAIL:', e); process.exit(1); });

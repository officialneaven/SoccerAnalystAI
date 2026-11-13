// Before/after screenshots P15: before = pre-P15 backup (8897, seek t/10 —
// no getInterpAt), after = canonical post-P15 (8896, seek t). TV t=194.5
// (easing visible: Amad ~1m off linear) + close-up t=4200.6 (Yoro turn).
// Desktop 1280x720 + mobile landscape 844x390. 0 pageerror expected.
const { chromium } = require('/home/hatch/tools/pw/node_modules/playwright');
const fs = require('fs');
const OUT = __dirname + '/checks/p15-shots';
fs.mkdirSync(OUT, { recursive: true });
const TL = 'demo-timeline.html?timeline=mu-ars-full-seed8-l5c.json&lite=1';
const SHOTS = [
  // [name, port, view, t, seekT]
  ['d-tv-1945-before', 8897, 'tv', 194.5, 19.45],
  ['d-tv-1945-after', 8896, 'tv', 194.5, 194.5],
  ['d-close-42006-before', 8897, 'closeup', 4200.6, 420.06],
  ['d-close-42006-after', 8896, 'closeup', 4200.6, 4200.6],
  ['m-tv-1945-before', 8897, 'tv', 194.5, 19.45],
  ['m-tv-1945-after', 8896, 'tv', 194.5, 194.5],
];
(async () => {
  let errors = 0;
  for (const [name, port, view, t, seekT] of SHOTS) {
    if (fs.existsSync(`${OUT}/${name}.png`)) { console.log(`[${name}] SKIP exists`); continue; }
    // Fresh browser per shot: a renderer crash on one shot must not kill the rest.
    const browser = await chromium.launch({ args: ['--disable-gpu', '--disable-dev-shm-usage'] });
    const mobile = name.startsWith('m-');
    const page = await browser.newPage({ viewport: mobile ? { width: 844, height: 390 } : { width: 1280, height: 720 } });
    page.on('pageerror', (e) => { errors++; console.log(`[${name} pageerror]`, String(e).slice(0, 200)); });
    try {
      await page.goto(`http://127.0.0.1:${port}/${TL}`, { waitUntil: 'domcontentloaded', timeout: 180000 });
      await page.waitForFunction(() => {
        if (window.__demo && window.__demo.ready) { window.__demo.setPlaying(false); return true; }
        return false;
      }, undefined, { timeout: 300000 });
      // JS-dispatched click: Playwright actionability click times out under
      // SwiftShader (~1fps main thread); a DOM click is sufficient here.
      await page.evaluate((v) => { const b = document.querySelector(`[data-camview="${v}"]`); if (!b) throw new Error('no button ' + v); b.click(); }, view);
      await page.evaluate((s) => window.__demo.seek(s), seekT);
      await page.waitForTimeout(5000); // let SwiftShader render the new frame
      const got = await page.evaluate(() => window.__demo.getT());
      // Screenshot under SwiftShader is slow — long timeout + retry.
      let shotOk = false;
      for (let attempt = 1; attempt <= 3 && !shotOk; attempt++) {
        try {
          await page.screenshot({ path: `${OUT}/${name}.png`, timeout: 120000 });
          shotOk = true;
        } catch (e) {
          console.log(`[${name}] screenshot attempt ${attempt} FAILED:`, String(e).split('\n')[0]);
          await page.waitForTimeout(5000);
        }
      }
      if (!shotOk) throw new Error('screenshot failed x3');
      console.log(`[${name}] OK getT=${got} (want ${t})`);
    } catch (e) {
      console.log(`[${name}] FAILED:`, String(e).split('\n')[0]);
    }
    await page.close().catch(() => {});
    await browser.close().catch(() => {});
  }
  console.log(`SHOTS DONE errors=${errors}`);
})().catch((e) => { console.error('SHOTS FAIL:', e); process.exit(1); });

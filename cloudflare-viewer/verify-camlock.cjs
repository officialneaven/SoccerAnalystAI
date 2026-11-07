// P13 camera-lock verify (resumable): skips shots that already exist on disk,
// one fresh browser per viewport, a crash in one viewport does not kill the other.
// 3 locked views x (desktop 1280x720 + mobile-land 844x390), drag lock test
// (desktop), close-up ball-centred test at 2 times (t=414, t=490).
const { chromium } = require('/home/hatch/tools/pw/node_modules/playwright');
const fs = require('fs');
const OUT = '/home/hatch/workspace/SoccerAnalystAI/cloudflare-viewer/checks';
const have = (n) => fs.existsSync(`${OUT}/${n}.png`);
async function shot(page, name, waitMs = 1500) {
  if (have(name)) { console.log(name, 'exists, skip'); return; }
  await page.waitForTimeout(waitMs);
  // CDP capture with fromSurface:false grabs the last presented frame
  // without waiting for a new compositor BeginFrame — plain screenshots
  // hang (600s) when the machine is loaded because the rAF loop starves.
  try {
    const session = await page.context().newCDPSession(page);
    const cap = session.send('Page.captureScreenshot', { format: 'png', fromSurface: false });
    const { data } = await Promise.race([
      cap,
      new Promise((_, rej) => setTimeout(() => rej(new Error('cdp capture timeout 60s')), 60000)),
    ]);
    fs.writeFileSync(`${OUT}/${name}.png`, Buffer.from(data, 'base64'));
    console.log(name, 'saved (cdp)');
  } catch (e) {
    console.log(name, 'cdp failed, fallback normal:', String(e).slice(0, 120));
    await page.screenshot({ path: `${OUT}/${name}.png`, timeout: 600000 });
    console.log(name, 'saved');
  }
}
async function seekTo(page, t) {
  const tl = await page.evaluate((tt) => {
    const s = document.getElementById('scrub');
    s.value = String(tt * 100);
    s.dispatchEvent(new Event('input', { bubbles: true }));
    return document.getElementById('tlabel')?.textContent;
  }, t);
  console.log('seek', t, '->', tl);
}
async function setView(page, v) {
  await page.evaluate((vv) => {
    document.querySelector(`[data-camview="${vv}"]`)?.click();
  }, v);
}
async function openPage(browser, w, h, tag) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  page.on('pageerror', (e) => console.log(`[${tag} pageerror]`, String(e).slice(0, 200)));
  await page.goto('http://127.0.0.1:8893/index.html?lite=1', { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.waitForFunction(() => (document.getElementById('status')?.textContent || '').includes('Nhấn Phát'), undefined, { timeout: 300000 });
  await page.evaluate(() => {
    const btn = [...document.querySelectorAll('button')].find((b) => b.textContent.includes('Tạm dừng'));
    if (btn) btn.click();
  });
  return page;
}
(async () => {
  const browser = await chromium.launch({ args: ['--disable-gpu'] });
  const DESKTOP_SHOTS = ['p13-tv-desktop', 'p13-lock-after-desktop', 'p13-overhead-desktop', 'p13-closeup-desktop', 'p13-closeup-t490-desktop', 'p13-tv-t490-desktop'];
  const MOBILE_SHOTS = ['p13-tv-mobile', 'p13-overhead-mobile', 'p13-closeup-mobile', 'p13-closeup-t490-mobile'];
  if (!DESKTOP_SHOTS.every(have)) {
  try {
    const page = await openPage(browser, 1280, 720, 'desktop');
    try {
      await seekTo(page, 414);
      await shot(page, 'p13-tv-desktop'); // also the lock-test BEFORE shot
      await page.mouse.move(640, 360);
      await page.mouse.down();
      await page.mouse.move(940, 460, { steps: 15 });
      await page.mouse.up();
      await shot(page, 'p13-lock-after-desktop', 1200);
      await setView(page, 'overhead');
      await shot(page, 'p13-overhead-desktop');
      await setView(page, 'closeup');
      await shot(page, 'p13-closeup-desktop');
      await seekTo(page, 490);
      await shot(page, 'p13-closeup-t490-desktop');
      await setView(page, 'tv');
      await shot(page, 'p13-tv-t490-desktop', 4000);
    } catch (e) { console.error('DESKTOP BLOCK FAIL:', String(e).slice(0, 300)); }
    await page.close().catch(() => {});
  } catch (e) { console.error('DESKTOP OPEN FAIL:', String(e).slice(0, 300)); }
  } else { console.log('desktop shots all exist, skip'); }
  if (!MOBILE_SHOTS.every(have)) {
  try {
    const page = await openPage(browser, 844, 390, 'mobile');
    try {
      await seekTo(page, 414);
      await shot(page, 'p13-tv-mobile');
      await setView(page, 'overhead');
      await shot(page, 'p13-overhead-mobile');
      await setView(page, 'closeup');
      await shot(page, 'p13-closeup-mobile');
      await seekTo(page, 490);
      await shot(page, 'p13-closeup-t490-mobile');
    } catch (e) { console.error('MOBILE BLOCK FAIL:', String(e).slice(0, 300)); }
    await page.close().catch(() => {});
  } catch (e) { console.error('MOBILE OPEN FAIL:', String(e).slice(0, 300)); }
  } else { console.log('mobile shots all exist, skip'); }
  await browser.close().catch(() => {});
  const missing = ['p13-tv-desktop', 'p13-lock-after-desktop', 'p13-overhead-desktop', 'p13-closeup-desktop', 'p13-closeup-t490-desktop', 'p13-tv-t490-desktop', 'p13-tv-mobile', 'p13-overhead-mobile', 'p13-closeup-mobile', 'p13-closeup-t490-mobile'].filter((n) => !have(n));
  console.log(missing.length ? `MISSING: ${missing.join(', ')}` : 'ALL 10 SHOTS DONE');
})().catch((e) => { console.error('VERIFY FAIL:', e); process.exit(1); });

// P15 verify: numeric easing/turn-rate probes (getInterpAt) + before/after
// screenshots. BEFORE = live pre-P15 JS (md5 5dff07d9, byte-identical to the
// pre-P15 build); AFTER = public/ with P15. One browser, sequential pages.
const { chromium } = require('/home/hatch/tools/pw/node_modules/playwright');
const fs = require('fs');
const OUT = '/home/hatch/workspace/SoccerAnalystAI/cloudflare-viewer/checks';
const TL = JSON.parse(fs.readFileSync('/home/hatch/workspace/SoccerAnalystAI/cloudflare-viewer/public/timelines/mu-ars-full-seed8-l5c.json'));
const frames = TL.frames;
const posAt = (fi, pid) => { const q = frames[fi].players.find((x) => x.id === pid); return q ? [q.x, q.z] : null; };
function herm(p0, p1, p2, p3, u) {
  const h00 = 2 * u ** 3 - 3 * u ** 2 + 1, h10 = u ** 3 - 2 * u ** 2 + u;
  const h01 = -2 * u ** 3 + 3 * u ** 2, h11 = u ** 3 - u ** 2;
  const m0 = [(p2[0] - p0[0]) / 2, (p2[1] - p0[1]) / 2], m1 = [(p3[0] - p1[0]) / 2, (p3[1] - p1[1]) / 2];
  return [h00 * p1[0] + h10 * m0[0] + h01 * p2[0] + h11 * m1[0], h00 * p1[1] + h10 * m0[1] + h01 * p2[1] + h11 * m1[1]];
}
const lin = (p1, p2, u) => [p1[0] + (p2[0] - p1[0]) * u, p1[1] + (p2[1] - p1[1]) * u];
const have = (n) => fs.existsSync(`${OUT}/${n}.png`);
async function shot(page, name, waitMs = 1500) {
  if (have(name)) { console.log(name, 'exists, skip'); return; }
  await page.waitForTimeout(waitMs);
  try {
    const session = await page.context().newCDPSession(page);
    const cap = session.send('Page.captureScreenshot', { format: 'png', fromSurface: false });
    const { data } = await Promise.race([cap, new Promise((_, rej) => setTimeout(() => rej(new Error('cdp timeout 60s')), 60000))]);
    fs.writeFileSync(`${OUT}/${name}.png`, Buffer.from(data, 'base64'));
    console.log(name, 'saved (cdp)');
  } catch (e) {
    console.log(name, 'cdp failed, fallback normal:', String(e).slice(0, 120));
    await page.screenshot({ path: `${OUT}/${name}.png`, timeout: 600000 });
    console.log(name, 'saved');
  }
}
async function openPage(browser, url, w, h, tag) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  page.on('pageerror', (e) => console.log(`[${tag} pageerror]`, String(e).slice(0, 200)));
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.waitForFunction(() => (document.getElementById('status')?.textContent || '').includes('Nhấn Phát'), undefined, { timeout: 300000 });
  await page.evaluate(() => window.__demo.setPlaying(false));
  return page;
}
async function seekTo(page, t) {
  await page.evaluate((tt) => window.__demo.seek(tt), t);
  await page.waitForTimeout(400);
}
async function setView(page, v) {
  await page.evaluate((vv) => { document.querySelector(`[data-camview="${vv}"]`)?.click(); }, v);
  await page.waitForTimeout(400);
}
(async () => {
  const browser = await chromium.launch({ args: ['--disable-gpu'] });
  // ---- AFTER (P15) numeric probes, desktop ----
  const page = await openPage(browser, 'http://127.0.0.1:8893/index.html?lite=1', 1280, 720, 'after');
  const probe = async (t) => page.evaluate((tt) => window.__demo.getInterpAt(tt), t);
  const cases = [
    { t: 194.5, pid: 'MU_10_Amad', i0: 194 },
    { t: 461.5, pid: 'ARS_10_Saka', i0: 461 },
    { t: 15.5, pid: 'MU_7_Mainoo', i0: 15 },
    { t: 1677.5, pid: 'MU_6_Baleba', i0: 1677 }, // teleport guard: expect LINEAR
  ];
  for (const c of cases) {
    const r = await probe(c.t);
    const got = r.players[c.pid];
    const p0 = posAt(c.i0 - 1, c.pid), p1 = posAt(c.i0, c.pid), p2 = posAt(c.i0 + 1, c.pid), p3 = posAt(c.i0 + 2, c.pid);
    const expH = herm(p0, p1, p2, p3, 0.5), expL = lin(p1, p2, 0.5);
    const dH = Math.hypot(got.x - expH[0], got.z - expH[1]);
    const dL = Math.hypot(got.x - expL[0], got.z - expL[1]);
    console.log(`${c.pid} t=${c.t} got=(${got.x},${got.z}) hermite=(${expH[0].toFixed(3)},${expH[1].toFixed(3)}) dHermite=${dH.toFixed(3)}m linear=(${expL[0].toFixed(3)},${expL[1].toFixed(3)}) dLinear=${dL.toFixed(3)}m`);
  }
  // ball stays linear at 4200.6
  const rb = await probe(4200.6);
  const b0 = frames[4200].ball, b1 = frames[4201].ball;
  const expBx = b0.x + (b1.x - b0.x) * 0.6, expBz = b0.z + (b1.z - b0.z) * 0.6;
  console.log(`ball t=4200.6 got=(${rb.ball.x},${rb.ball.z}) linear=(${expBx.toFixed(3)},${expBz.toFixed(3)}) d=${Math.hypot(rb.ball.x - expBx, rb.ball.z - expBz).toFixed(3)}m`);
  // Yoro facing turn-rate: 4200.4 -> 4200.5 -> 4200.6 -> 4200.7 (0.1s steps, 36 deg/step max)
  // rotY target: 90-facing: t4200 facing -98.56 -> 188.56; t4201 facing -0.51 -> 90.51
  for (const t of [4200.4, 4200.5, 4200.6, 4200.7]) {
    const r = await probe(t);
    console.log(`Yoro t=${t} rotYDeg=${r.players['MU_4_Yoro'].rotYDeg} (target ${t < 4200.5 ? 188.56 : 90.51})`);
  }
  // ---- AFTER screenshots ----
  await setView(page, 'tv');
  await seekTo(page, 194.5);
  await shot(page, 'p15-after-tv-194-desktop');
  await setView(page, 'closeup');
  await seekTo(page, 4200.6);
  await shot(page, 'p15-after-closeup-4200-desktop');
  await page.close().catch(() => {});
  // ---- BEFORE screenshots (live pre-P15 JS), desktop ----
  const pb = await openPage(browser, 'http://127.0.0.1:8894/index.html?lite=1', 1280, 720, 'before');
  await setView(pb, 'tv');
  await seekTo(pb, 194.5);
  await shot(pb, 'p15-before-tv-194-desktop');
  await setView(pb, 'closeup');
  await seekTo(pb, 4200.6);
  await shot(pb, 'p15-before-closeup-4200-desktop');
  await pb.close().catch(() => {});
  // ---- Mobile 844x390: AFTER tv-194 + closeup-4200, BEFORE tv-194 ----
  const pm = await openPage(browser, 'http://127.0.0.1:8893/index.html?lite=1', 844, 390, 'mobile-after');
  await setView(pm, 'tv');
  await seekTo(pm, 194.5);
  await shot(pm, 'p15-after-tv-194-mobile');
  await setView(pm, 'closeup');
  await seekTo(pm, 4200.6);
  await shot(pm, 'p15-after-closeup-4200-mobile');
  await pm.close().catch(() => {});
  const pbm = await openPage(browser, 'http://127.0.0.1:8894/index.html?lite=1', 844, 390, 'mobile-before');
  await setView(pbm, 'tv');
  await seekTo(pbm, 194.5);
  await shot(pbm, 'p15-before-tv-194-mobile');
  await pbm.close().catch(() => {});
  await browser.close().catch(() => {});
  console.log('P15 VERIFY DONE');
})().catch((e) => { console.error('VERIFY FAIL:', e); process.exit(1); });

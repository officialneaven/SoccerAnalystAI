// P15 sync verify on canonical viewer-3d (port 8896) + isolated rebuild
// (port 8898) + sample-timeline sanity (default 10s/0.1s timeline).
// Modelled on cloudflare-viewer/verify-p15-recheck.cjs; expectations
// computed independently from the timeline JSON in Node.
// Readiness waits on window.__demo.ready (P13 lesson: canonical status
// reads 'Lỗi clip: ...' when 2 anims 404, even though the page is ready).
const { chromium } = require('/home/hatch/tools/pw/node_modules/playwright');
const fs = require('fs');
const TL = JSON.parse(fs.readFileSync('/home/hatch/workspace/SoccerAnalystAI/viewer-3d/timelines/mu-ars-full-seed8-l5c.json'));
const SAMPLE = JSON.parse(fs.readFileSync('/home/hatch/workspace/SoccerAnalystAI/viewer-3d/timelines/mu-bou-sample-buildup-10s.json'));
const frames = TL.frames;
const posAt = (fi, pid) => { const q = frames[fi].players.find((x) => x.id === pid); return q ? [q.x, q.z] : null; };
function herm(p0, p1, p2, p3, u) {
  const h00 = 2 * u ** 3 - 3 * u ** 2 + 1, h10 = u ** 3 - 2 * u ** 2 + u;
  const h01 = -2 * u ** 3 + 3 * u ** 2, h11 = u ** 3 - u ** 2;
  const m0 = [(p2[0] - p0[0]) / 2, (p2[1] - p0[1]) / 2], m1 = [(p3[0] - p1[0]) / 2, (p3[1] - p1[1]) / 2];
  return [h00 * p1[0] + h10 * m0[0] + h01 * p2[0] + h11 * m1[0], h00 * p1[1] + h10 * m0[1] + h01 * p2[1] + h11 * m1[1]];
}
const lin = (p1, p2, u) => [p1[0] + (p2[0] - p1[0]) * u, p1[1] + (p2[1] - p1[1]) * u];
const CASES = [
  { t: 193.5, pid: 'MU_10_Amad', i0: 193, expect: 'hermite' },
  { t: 460.5, pid: 'ARS_10_Saka', i0: 460, expect: 'hermite' },
  { t: 194.5, pid: 'MU_10_Amad', i0: 194, expect: 'hermite' },
  { t: 461.5, pid: 'ARS_10_Saka', i0: 461, expect: 'hermite' },
  { t: 1677.5, pid: 'MU_6_Baleba', i0: 1677, expect: 'linear' },
  { t: 15.5, pid: 'MU_7_Mainoo', i0: 15, expect: 'hermite' },
];
const YORO_EXP = { 4200.4: 188.6, 4200.5: 152.6, 4200.6: 116.6, 4200.7: 90.5 };

async function runSuite(page, label) {
  let pass = 0, total = 0;
  const probe = async (t) => page.evaluate((tt) => window.__demo.getInterpAt(tt), t);
  for (const c of CASES) {
    total++;
    const r = await probe(c.t);
    const got = r.players[c.pid];
    const p0 = posAt(c.i0 - 1, c.pid), p1 = posAt(c.i0, c.pid), p2 = posAt(c.i0 + 1, c.pid), p3 = posAt(c.i0 + 2, c.pid);
    const expH = herm(p0, p1, p2, p3, 0.5), expL = lin(p1, p2, 0.5);
    const dH = Math.hypot(got.x - expH[0], got.z - expH[1]);
    const dL = Math.hypot(got.x - expL[0], got.z - expL[1]);
    const ok = c.expect === 'hermite' ? dH < 0.005 : dL < 0.005;
    if (ok) pass++;
    console.log(`[${label}] ${ok ? 'PASS' : 'FAIL'} ${c.pid} t=${c.t} expect=${c.expect} got=(${got.x},${got.z}) dHermite=${dH.toFixed(3)}m dLinear=${dL.toFixed(3)}m`);
  }
  // Ball stays linear: t=4200.6 -> (-27.408, 0.746)
  total++;
  const rb = await probe(4200.6);
  const dBall = Math.hypot(rb.ball.x - (-27.408), rb.ball.z - 0.746);
  const okBall = dBall < 0.005;
  if (okBall) pass++;
  console.log(`[${label}] ${okBall ? 'PASS' : 'FAIL'} ball t=4200.6 got=(${rb.ball.x},${rb.ball.z}) dLinear=${dBall.toFixed(3)}m`);
  // Turn-rate: Yoro tackle t=4200, 36 deg / 0.1s
  for (const t of [4200.4, 4200.5, 4200.6, 4200.7]) {
    total++;
    const r = await probe(t);
    const got = r.players['MU_4_Yoro'].rotYDeg;
    const ok = Math.abs(got - YORO_EXP[t]) < 1.5;
    if (ok) pass++;
    console.log(`[${label}] ${ok ? 'PASS' : 'FAIL'} Yoro t=${t} rotYDeg=${got} expect=${YORO_EXP[t]}`);
  }
  console.log(`[${label}] EASING+BALL+TURN ${pass}/${total} PASS`);
  return pass === total;
}

(async () => {
  const browser = await chromium.launch({ args: ['--disable-gpu', '--disable-dev-shm-usage'] });
  let allOk = true;
  // --- 1. Canonical, L5c full match ---
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  page.on('pageerror', (e) => console.log('[canonical pageerror]', String(e).slice(0, 200)));
  await page.goto('http://127.0.0.1:8896/demo-timeline.html?timeline=mu-ars-full-seed8-l5c.json&lite=1', { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.waitForFunction(() => window.__demo && window.__demo.ready, undefined, { timeout: 300000 });
  await page.evaluate(() => window.__demo.setPlaying(false));
  allOk = await runSuite(page, 'canonical-L5c') && allOk;
  // Seek correctness (the x10 fix): seek(414) must show t=414.0s content
  for (const t of [414, 490]) {
    const st = await page.evaluate((tt) => { window.__demo.seek(tt); return { t: window.__demo.getT(), label: document.getElementById('tlabel').textContent }; }, t);
    const ok = st.t === t && st.label.includes(`${t}.0s`);
    allOk = ok && allOk;
    console.log(`[canonical-L5c] ${ok ? 'PASS' : 'FAIL'} seek(${t}) -> getT=${st.t} label="${st.label}"`);
  }
  await page.close();
  // --- 2. Canonical, default sample timeline (10s, 0.1s frames) ---
  const page2 = await browser.newPage({ viewport: { width: 960, height: 540 } });
  page2.on('pageerror', (e) => console.log('[sample pageerror]', String(e).slice(0, 200)));
  await page2.goto('http://127.0.0.1:8896/demo-timeline.html?lite=1', { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page2.waitForFunction(() => window.__demo && window.__demo.ready, undefined, { timeout: 300000 });
  await page2.evaluate(() => window.__demo.setPlaying(false));
  const s = await page2.evaluate(() => window.__demo.getInterpAt(5.0));
  const fp50 = SAMPLE.frames[50].players[0];
  const got50 = s.players[fp50.id];
  const dS = Math.hypot(got50.x - fp50.x, got50.z - fp50.z);
  const okS = dS < 0.005;
  allOk = okS && allOk;
  console.log(`[canonical-sample] ${okS ? 'PASS' : 'FAIL'} getInterpAt(5.0) ${fp50.id} got=(${got50.x},${got50.z}) frame50=(${fp50.x},${fp50.z}) d=${dS.toFixed(3)}m`);
  const st2 = await page2.evaluate(() => { window.__demo.seek(5); return { t: window.__demo.getT(), label: document.getElementById('tlabel').textContent }; });
  const okS2 = st2.t === 5 && st2.label.includes('5.0s');
  allOk = okS2 && allOk;
  console.log(`[canonical-sample] ${okS2 ? 'PASS' : 'FAIL'} seek(5) -> getT=${st2.t} label="${st2.label}"`);
  await page2.close();
  // --- 3. Isolated rebuild (deploy page) ---
  const page3 = await browser.newPage({ viewport: { width: 960, height: 540 } });
  page3.on('pageerror', (e) => console.log('[rebuild pageerror]', String(e).slice(0, 200)));
  await page3.goto('http://127.0.0.1:8898/index.html?lite=1', { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page3.waitForFunction(() => window.__demo && window.__demo.ready, undefined, { timeout: 300000 });
  await page3.evaluate(() => window.__demo.setPlaying(false));
  allOk = await runSuite(page3, 'rebuild') && allOk;
  await page3.close();
  await browser.close().catch(() => {});
  console.log(allOk ? 'ALL SUITES PASS' : 'SOME CHECKS FAILED');
  process.exit(allOk ? 0 : 1);
})().catch((e) => { console.error('FAIL:', e); process.exit(1); });

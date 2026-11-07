// P15 re-verify after the dNext fix (was nn-fp = 2s span, now nn-q = next
// 1s interval). All 6 easing cases + Yoro turn-rate re-check.
const { chromium } = require('/home/hatch/tools/pw/node_modules/playwright');
const fs = require('fs');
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
(async () => {
  const browser = await chromium.launch({ args: ['--disable-gpu'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('pageerror', (e) => console.log('[pageerror]', String(e).slice(0, 200)));
  await page.goto('http://127.0.0.1:8893/index.html?lite=1', { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.waitForFunction(() => (document.getElementById('status')?.textContent || '').includes('Nhấn Phát'), undefined, { timeout: 300000 });
  await page.evaluate(() => window.__demo.setPlaying(false));
  const probe = async (t) => page.evaluate((tt) => window.__demo.getInterpAt(tt), t);
  const cases = [
    { t: 193.5, pid: 'MU_10_Amad', i0: 193, expect: 'hermite' },
    { t: 460.5, pid: 'ARS_10_Saka', i0: 460, expect: 'hermite' },
    { t: 194.5, pid: 'MU_10_Amad', i0: 194, expect: 'hermite' },
    { t: 461.5, pid: 'ARS_10_Saka', i0: 461, expect: 'hermite' },
    { t: 1677.5, pid: 'MU_6_Baleba', i0: 1677, expect: 'linear' },
    { t: 15.5, pid: 'MU_7_Mainoo', i0: 15, expect: 'hermite' },
  ];
  let pass = 0;
  for (const c of cases) {
    const r = await probe(c.t);
    const got = r.players[c.pid];
    const p0 = posAt(c.i0 - 1, c.pid), p1 = posAt(c.i0, c.pid), p2 = posAt(c.i0 + 1, c.pid), p3 = posAt(c.i0 + 2, c.pid);
    const expH = herm(p0, p1, p2, p3, 0.5), expL = lin(p1, p2, 0.5);
    const dH = Math.hypot(got.x - expH[0], got.z - expH[1]);
    const dL = Math.hypot(got.x - expL[0], got.z - expL[1]);
    const ok = c.expect === 'hermite' ? dH < 0.005 : dL < 0.005;
    if (ok) pass++;
    console.log(`${ok ? 'PASS' : 'FAIL'} ${c.pid} t=${c.t} expect=${c.expect} got=(${got.x},${got.z}) dHermite=${dH.toFixed(3)}m dLinear=${dL.toFixed(3)}m`);
  }
  for (const t of [4200.4, 4200.5, 4200.6, 4200.7]) {
    const r = await probe(t);
    console.log(`Yoro t=${t} rotYDeg=${r.players['MU_4_Yoro'].rotYDeg}`);
  }
  await browser.close().catch(() => {});
  console.log(`EASING ${pass}/6 PASS`);
})().catch((e) => { console.error('FAIL:', e); process.exit(1); });

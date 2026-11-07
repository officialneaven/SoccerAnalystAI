// P15 follow-up: the two ~1m easing cases, correctly labelled this time.
// Python scan interval was frames[i-1]->frames[i] (midpoint t=i-0.5).
const { chromium } = require('/home/hatch/tools/pw/node_modules/playwright');
(async () => {
  const browser = await chromium.launch({ args: ['--disable-gpu'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await page.goto('http://127.0.0.1:8893/index.html?lite=1', { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.waitForFunction(() => (document.getElementById('status')?.textContent || '').includes('Nhấn Phát'), undefined, { timeout: 300000 });
  await page.evaluate(() => window.__demo.setPlaying(false));
  for (const [t, pid, expH, expL] of [
    [193.5, 'MU_10_Amad', [34.086, 22.410], [33.055, 22.395]],
    [460.5, 'ARS_10_Saka', [-31.914, 26.319], [-30.925, 26.185]],
  ]) {
    const r = await page.evaluate((tt) => window.__demo.getInterpAt(tt), t);
    const g = r.players[pid];
    const dH = Math.hypot(g.x - expH[0], g.z - expH[1]);
    const dL = Math.hypot(g.x - expL[0], g.z - expL[1]);
    console.log(`${pid} t=${t} got=(${g.x},${g.z}) dHermite=${dH.toFixed(3)}m dLinear=${dL.toFixed(3)}m (hermite-linear dev=${Math.hypot(expH[0]-expL[0], expH[1]-expL[1]).toFixed(3)}m)`);
  }
  await browser.close().catch(() => {});
  console.log('FOLLOW-UP DONE');
})().catch((e) => { console.error('FAIL:', e); process.exit(1); });

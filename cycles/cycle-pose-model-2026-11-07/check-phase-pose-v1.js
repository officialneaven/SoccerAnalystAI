#!/usr/bin/env node
// Quick phase check: __demo.getPhase at the slide / tackle frames.
// The slide-tv shot (t=60.6, run 1) showed a phase label reading
// "REACT: tiếp cận; đang xoạc" where ACT was expected — verify what
// getPhase actually returns at the slide frames.
const { chromium } = require('/home/hatch/tools/pw/node_modules/playwright');
const BASE = 'http://127.0.0.1:8893/?lite=1';
const CHECKS = [
  { t: 60.6, pid: 'ARS_6_Zubimendi', why: 'slide-tv shot (run 1) label' },
  { t: 390.6, pid: 'MU_4_Yoro', why: 'slide-closeup t=390' },
  { t: 4200.6, pid: 'MU_4_Yoro', why: 'slide-closeup2 t=4200' },
  { t: 480.2, pid: 'MU_3_deLigt', why: 'standing-tackle t=480.2' },
  { t: 5.2, pid: 'MU_8_Fernandes', why: 'pass t=5.2' },
];
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForFunction(
    () => window.__demo && window.__demo.ready && document.getElementById('status').textContent.includes('Nhấn Phát'),
    undefined, { timeout: 180000 });
  await page.evaluate(() => window.__demo.setPlaying(false));
  for (const c of CHECKS) {
    await page.evaluate((t) => window.__demo.seek(t), c.t);
    await page.waitForTimeout(500);
    const phase = await page.evaluate((pid) => window.__demo.getPhase(pid), c.pid);
    const pose = await page.evaluate((pid) => window.__demo.getPose(pid), c.pid);
    console.log(`t=${c.t} ${c.pid} (${c.why}): phase=${phase} | pose=${pose.pose} curAnim=${pose.curAnim}`);
  }
  await browser.close();
  console.log('DONE');
})().catch((e) => { console.error('FATAL', e); process.exit(1); });

#!/usr/bin/env node
// Pose v1 screenshot run #3 (remaining shots after run #2 died at shot 5
// — browser closed mid-run, "Target page, context or browser has been
// closed", no orphans left behind):
//   - mobile: sprint, stand, gk-set, gk-shuffle (4 standard shots left)
//   - desktop + mobile re-shoots: standing-tackle t=480.2 (pose window
//     [480,481) — t=480.5 rounds to frame 481 = 'jog'), slide-closeup2
//     t=4200.6 Yoro (midfield, ball 0.0m at t+1, 2 players within 5m).
// Runs against the FIXED build (corrected poseYOffset — hip no longer
// buried; hipBone diagnostic present). Same proven method.
const { chromium } = require('/home/hatch/tools/pw/node_modules/playwright');

const BASE = 'http://127.0.0.1:8893/?lite=1';
const OUT = '/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-pose-model-2026-11-07/shots-pose-v1';
const RUNS = [
  { vp: { name: 'mobile', width: 844, height: 390 }, shots: [
    { name: 'sprint', t: 602, pid: 'MU_6_Baleba', view: 'closeup' },
    { name: 'stand', t: 0, pid: 'MU_1_Lammens', view: 'tv' },
    { name: 'gk-set', t: 623, pid: 'MU_1_Lammens', view: 'closeup' },
    { name: 'gk-shuffle', t: 376, pid: 'ARS_1_Raya', view: 'closeup' },
  ] },
  { vp: { name: 'desktop', width: 1280, height: 720 }, shots: [
    { name: 'standing-tackle', t: 480.2, pid: 'MU_3_deLigt', view: 'closeup' },
    { name: 'slide-closeup2', t: 4200.6, pid: 'MU_4_Yoro', view: 'closeup' },
  ] },
  { vp: { name: 'mobile', width: 844, height: 390 }, shots: [
    { name: 'standing-tackle', t: 480.2, pid: 'MU_3_deLigt', view: 'closeup' },
    { name: 'slide-closeup2', t: 4200.6, pid: 'MU_4_Yoro', view: 'closeup' },
  ] },
];

(async () => {
  const fs = require('fs');
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const results = [];
  for (const run of RUNS) {
    const vp = run.vp;
    const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
    const errors = [];
    page.on('pageerror', (e) => errors.push('PAGEERROR: ' + e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push('CONSOLE: ' + m.text()); });
    await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 120000 });
    await page.waitForFunction(
      () => window.__demo && window.__demo.ready && document.getElementById('status').textContent.includes('Nhấn Phát'),
      undefined, { timeout: 180000 });
    const clips = await page.evaluate(() => window.__demo.getClipCache());
    const demoErrors = await page.evaluate(() => window.__demo.errors);
    console.log(`[${vp.name}] ready. clipCache(${clips.length}): ${clips.join(', ')}`);
    console.log(`[${vp.name}] clipErrors: ${JSON.stringify(demoErrors)}`);
    await page.evaluate(() => window.__demo.setPlaying(false));
    for (const s of run.shots) {
      await page.evaluate((view) => {
        const b = document.querySelector(`[data-camview="${view}"]`);
        if (b) b.click();
      }, s.view);
      await page.evaluate(({ pid, view }) => {
        if (view === 'closeup') window.__demo.followPlayer(pid);
        else window.__demo.unfollowPlayer();
      }, { pid: s.pid, view: s.view });
      await page.evaluate((t) => window.__demo.seek(t), s.t);
      await page.waitForTimeout(700);
      const pose = await page.evaluate((pid) => window.__demo.getPose(pid), s.pid);
      const file = `${OUT}/${s.name}-${vp.name}.png`;
      await page.screenshot({ path: file, timeout: 600000 });
      console.log(`[${vp.name}] ${s.name} t=${s.t} ${s.pid}: pose=${pose.pose} curAnim=${pose.curAnim} hipY=${pose.hipY} hipBone=${pose.hipBone} groupY=${pose.groupY} leanDeg=${pose.leanDeg} facing=${pose.facing_deg} -> ${file}`);
      results.push({ viewport: vp.name, ...s, ...pose, file });
    }
    console.log(`[${vp.name}] page errors: ${JSON.stringify(errors)}`);
    await page.close();
  }
  await browser.close();
  fs.writeFileSync(`${OUT}/results-remaining.json`, JSON.stringify(results, null, 1));
  console.log('DONE', results.length, 'shots');
})().catch((e) => { console.error('FATAL', e); process.exit(1); });

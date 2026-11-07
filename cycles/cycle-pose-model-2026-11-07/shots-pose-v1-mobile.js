#!/usr/bin/env node
// Pose v1 screenshot run #2: mobile viewport (844x390) for the 9 standard
// shots + re-shoots (desktop + mobile) for the two desktop shots that
// need a redo:
//   - standing-tackle t=480.2 (not 480.5): the pose window is [480,481),
//     so t=480.5 rounds to frame 481 = 'jog'; t=480.2 rounds to 480.
//   - slide-closeup2 t=4200.6 Yoro: midfield (-26,1), ball 0.0m at t+1,
//     only 2 players within 5m — clearer than the t=390 goalmouth shot
//     (goal net in the way, labels overlapping).
// Same proven method as shots-pose-v1.js; logs hipBone (P14 diagnostic
// added 2026-11-07 after the exact-name bone lookup returned null).
const { chromium } = require('/home/hatch/tools/pw/node_modules/playwright');

const BASE = 'http://127.0.0.1:8893/?lite=1';
const OUT = '/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-pose-model-2026-11-07/shots-pose-v1';
const SHOTS = [
  { name: 'slide-closeup', t: 390.6, pid: 'MU_4_Yoro', view: 'closeup' },
  { name: 'standing-tackle', t: 480.5, pid: 'MU_3_deLigt', view: 'closeup' },
  { name: 'pass', t: 5.2, pid: 'MU_8_Fernandes', view: 'closeup' },
  { name: 'shot', t: 498.8, pid: 'MU_11_Sesko', view: 'closeup' },
  { name: 'dribble', t: 16.0, pid: 'MU_7_Mainoo', view: 'closeup' },
  { name: 'sprint', t: 602, pid: 'MU_6_Baleba', view: 'closeup' },
  { name: 'stand', t: 0, pid: 'MU_1_Lammens', view: 'tv' },
  { name: 'gk-set', t: 623, pid: 'MU_1_Lammens', view: 'closeup' },
  { name: 'gk-shuffle', t: 376, pid: 'ARS_1_Raya', view: 'closeup' },
];
const RESHOOTS = [
  { name: 'standing-tackle', t: 480.2, pid: 'MU_3_deLigt', view: 'closeup' },
  { name: 'slide-closeup2', t: 4200.6, pid: 'MU_4_Yoro', view: 'closeup' },
];
const RUNS = [
  { vp: { name: 'mobile', width: 844, height: 390 }, shots: SHOTS },
  { vp: { name: 'desktop', width: 1280, height: 720 }, shots: RESHOOTS },
  { vp: { name: 'mobile', width: 844, height: 390 }, shots: RESHOOTS },
];

(async () => {
  const fs = require('fs');
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const results = [];
  for (const run of RUNS) {
    const vp = run.vp;
    const shots = run.shots;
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
    for (const s of shots) {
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
  fs.writeFileSync(`${OUT}/results-mobile.json`, JSON.stringify(results, null, 1));
  console.log('DONE', results.length, 'shots');
})().catch((e) => { console.error('FATAL', e); process.exit(1); });

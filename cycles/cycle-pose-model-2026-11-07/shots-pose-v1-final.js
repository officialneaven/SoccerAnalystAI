#!/usr/bin/env node
// Pose v1 screenshot run #5 (final): the 4 shots left after the VM
// restarted mid-run #4 (08:00 UTC, /tmp wiped, run died just after the
// standing-tackle desktop re-shoot landed at 08:00:20):
//   - slide-closeup2 desktop + mobile (t=4200.6 Yoro, midfield, ball
//     0.0m at t+1) — the KEY acceptance shot for the corrected
//     poseYOffset (hip should land ~0.25m, not -0.28m).
//   - standing-tackle mobile t=480.2 (re-shoot; t=480.5 rounds to jog).
//   - stand mobile t=0 (the one standard mobile shot still missing).
// One fresh browser per shot + 3 attempts each (resilience proven
// necessary: runs #2/#3 died to browser closes under memory pressure).
const { chromium } = require('/home/hatch/tools/pw/node_modules/playwright');
const fs = require('fs');

const BASE = 'http://127.0.0.1:8893/?lite=1';
const OUT = '/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-pose-model-2026-11-07/shots-pose-v1';
const SHOTS = [
  { vp: 'desktop', w: 1280, h: 720, name: 'slide-closeup2', t: 4200.6, pid: 'MU_4_Yoro', view: 'closeup' },
  { vp: 'mobile', w: 844, h: 390, name: 'slide-closeup2', t: 4200.6, pid: 'MU_4_Yoro', view: 'closeup' },
  { vp: 'mobile', w: 844, h: 390, name: 'standing-tackle', t: 480.2, pid: 'MU_3_deLigt', view: 'closeup' },
  { vp: 'mobile', w: 844, h: 390, name: 'stand', t: 0, pid: 'MU_1_Lammens', view: 'tv' },
];

async function takeShot(s) {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: s.w, height: s.h } });
    const errors = [];
    page.on('pageerror', (e) => errors.push('PAGEERROR: ' + e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push('CONSOLE: ' + m.text()); });
    await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 120000 });
    await page.waitForFunction(
      () => window.__demo && window.__demo.ready && document.getElementById('status').textContent.includes('Nhấn Phát'),
      undefined, { timeout: 180000 });
    const clips = await page.evaluate(() => window.__demo.getClipCache());
    console.log(`[${s.vp}] ready (${clips.length} clips) for ${s.name}`);
    await page.evaluate(() => window.__demo.setPlaying(false));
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
    const file = `${OUT}/${s.name}-${s.vp}.png`;
    await page.screenshot({ path: file, timeout: 600000 });
    console.log(`[${s.vp}] ${s.name} t=${s.t} ${s.pid}: pose=${pose.pose} curAnim=${pose.curAnim} hipY=${pose.hipY} hipBone=${pose.hipBone} groupY=${pose.groupY} leanDeg=${pose.leanDeg} facing=${pose.facing_deg} -> ${file}`);
    console.log(`[${s.vp}] ${s.name} page errors: ${JSON.stringify(errors)}`);
    return { viewport: s.vp, ...s, ...pose, file };
  } finally {
    await browser.close().catch(() => {});
  }
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const results = [];
  for (const s of SHOTS) {
    let done = false;
    for (let attempt = 1; attempt <= 3 && !done; attempt++) {
      try {
        results.push(await takeShot(s));
        done = true;
      } catch (e) {
        console.error(`[${s.vp}] ${s.name} attempt ${attempt} FAILED: ${e.message}`);
        if (attempt === 3) console.error(`[${s.vp}] ${s.name} GIVING UP after 3 attempts`);
      }
    }
  }
  fs.writeFileSync(`${OUT}/results-final.json`, JSON.stringify(results, null, 1));
  console.log('DONE', results.length, 'of', SHOTS.length, 'shots');
})().catch((e) => { console.error('FATAL', e); process.exit(1); });

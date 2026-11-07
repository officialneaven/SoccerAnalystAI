// Load test for demo-timeline.html: default sample + ?timeline= real file.
// Checks: page ready flag, no page errors, seeking across ball-null frames
// does not crash, warning text swaps for the real timeline, anims load.
import { chromium } from '/home/hatch/tools/pw/node_modules/playwright/index.mjs';

const BASE = 'http://127.0.0.1:8892/demo-timeline.html';

async function testPage(browser, url, label) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  console.log('--- ' + label + ' ---');
  console.log('URL: ' + url);
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
  // Wait for demo ready (timeline loaded + frame 0 applied). Clips are big
  // (39MB FBX each) so allow a long time on this weak machine.
  try {
    await page.waitForFunction(() => window.__demo && window.__demo.ready, null, { timeout: 240000 });
    console.log('ready: true');
  } catch {
    console.log('ready: TIMEOUT (demo did not reach frame 0)');
  }
  const status = await page.evaluate(() => document.getElementById('status')?.textContent);
  console.log('status: ' + status);
  const warn = await page.evaluate(() => document.querySelector('.warn')?.textContent);
  console.log('warn: ' + warn);
  const clipErrors = await page.evaluate(() => (window.__demo ? window.__demo.errors : null));
  console.log('clipErrors: ' + JSON.stringify(clipErrors));
  // Seek across frames incl. ball-null frames (real file: t=1.0 CROSS ball
  // null, t=14.3 OUT ball null) and confirm no crash + time advances.
  for (const t of [0, 1.0, 2.9, 7.4, 13.3, 14.3, 15.4]) {
    await page.evaluate((tt) => window.__demo.seek(tt), t);
    await page.waitForTimeout(300);
    const cur = await page.evaluate(() => window.__demo.getT());
    console.log(`seek ${t} -> getT ${cur}`);
  }
  const anims = await page.evaluate(() => window.__demo.getPlayerAnims());
  const animVals = [...new Set(Object.values(anims))];
  console.log('player anims at end: ' + JSON.stringify(animVals));
  console.log('errors: ' + (errors.length ? JSON.stringify(errors.slice(0, 10)) : 'NONE'));
  try {
    await page.screenshot({ path: '/tmp/demo-' + label.replace(/[^A-Za-z0-9]+/g, '-') + '.png' });
    console.log('screenshot saved');
  } catch (e) {
    console.log('screenshot FAILED: ' + e.message);
  }
  await page.close();
  return errors;
}

const browser = await chromium.launch({ args: ['--disable-gpu', '--no-sandbox'] });
try {
  const e1 = await testPage(browser, BASE, 'default-sample');
  const e2 = await testPage(browser, BASE + '?timeline=soccertrack-117093-real-cross-header-shot.json', 'real-soccertrack');
  const e3 = await testPage(browser, BASE + '?timeline=../secret.json', 'bad-param-fallback');
  console.log('=== SUMMARY ===');
  console.log('default errors: ' + e1.length + ' | real errors: ' + e2.length + ' | bad-param errors: ' + e3.length);
} finally {
  await browser.close();
}

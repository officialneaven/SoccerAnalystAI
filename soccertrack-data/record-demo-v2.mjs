// Recorder v2: gates the RAF loop so the software renderer does
// exactly ONE render per captured frame instead of hogging the CPU
// continuously (which starved evaluate/screenshot round-trips).
// First 8 frames are timed; if avg > 6s/frame the script aborts
// (caller pivots to the 2D fallback) instead of grinding for hours.
import { chromium } from '/home/hatch/tools/pw/node_modules/playwright/index.mjs';
import fs from 'node:fs';

const OUT = '/tmp/demo-frames';
fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ headless: true, args: ['--disable-gpu', '--use-angle=swiftshader', '--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 854, height: 480 } });
const pageErrors = [];
page.on('pageerror', e => pageErrors.push(String(e).slice(0, 200)));
await page.route('**/*.fbx', route => route.abort());
await page.goto('http://127.0.0.1:8892/demo-timeline.html?timeline=soccertrack-117093-real-cross-header-shot.json&lite=1', { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => window.__demo && window.__demo.ready, null, { timeout: 180000, polling: 2000 });
console.log('ready. clipErrors:', await page.evaluate(() => window.__demo.errors));
await page.addStyleTag({ content: '.err{display:none!important}' });
await page.evaluate(() => window.__demo.setPlaying(false));
await page.evaluate(() => window.__demo.seek(0));
// Gate RAF: queue callbacks instead of scheduling them.
await page.evaluate(() => {
  window.__q = [];
  window.requestAnimationFrame = (cb) => { window.__q.push(cb); return window.__q.length; };
  window.__tick = () => { const cbs = window.__q.splice(0); for (const cb of cbs) { try { cb(performance.now()); } catch (e) {} } };
});
await page.waitForTimeout(1000); // let one already-scheduled browser tick drain
const tick = async (t) => {
  const s = Date.now();
  await page.evaluate(tt => window.__demo.seek(tt), t);
  await page.evaluate(() => window.__tick());
  await page.waitForTimeout(800);
  const p = `${OUT}/frame-${String(Math.round(t * 10)).padStart(3, '0')}.png`;
  await page.screenshot({ path: p, timeout: 120000 });
  return (Date.now() - s) / 1000;
};
const probe = [];
for (let i = 0; i < 8; i++) probe.push(await tick(i / 10));
const avg = probe.reduce((a, b) => a + b, 0) / probe.length;
console.log('probe per-frame s:', probe.map(x => x.toFixed(1)).join(','), 'avg=', avg.toFixed(1));
if (avg > 6) { console.log('ABORT: too slow for 3D capture'); await browser.close(); process.exit(2); }
for (let i = 8; i <= 154; i++) {
  const c = await tick(i / 10);
  if (i % 25 === 0) console.log('frame', i, 't=', (i / 10).toFixed(1), 'cost=', c.toFixed(1), 's');
}
console.log('pageErrors:', pageErrors.length, pageErrors.slice(0, 5));
await browser.close();
console.log('DONE');

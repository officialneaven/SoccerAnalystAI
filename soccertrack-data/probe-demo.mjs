// Probe: how long does the demo take to become ready, and can a
// single screenshot be captured at small viewport?
import { chromium } from '/home/hatch/tools/pw/node_modules/playwright/index.mjs';
const browser = await chromium.launch({ headless: true, args: ['--disable-gpu', '--use-angle=swiftshader', '--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 854, height: 480 } });
page.on('pageerror', e => console.log('PAGEERROR:', String(e).slice(0, 200)));
page.on('console', m => { if (m.type() === 'error') console.log('CONSOLE-ERR:', m.text().slice(0, 200)); });
await page.route('**/*.fbx', route => route.abort());
const t0 = Date.now();
await page.goto('http://127.0.0.1:8892/demo-timeline.html?timeline=soccertrack-117093-real-cross-header-shot.json&lite=1', { waitUntil: 'domcontentloaded', timeout: 120000 });
console.log('domcontentloaded at', ((Date.now() - t0) / 1000).toFixed(1), 's');
for (let i = 0; i < 18; i++) {
  await page.waitForTimeout(10000);
  const st = await page.evaluate(() => {
    const s = document.getElementById('status');
    const c = document.querySelector('canvas');
    return { status: s ? s.textContent : '?', canvas: !!c, ready: !!(window.__demo && window.__demo.ready), t: window.__demo ? window.__demo.getT() : null };
  }).catch(e => ({ err: String(e).slice(0, 120) }));
  console.log('t+' + ((Date.now() - t0) / 1000).toFixed(0) + 's', JSON.stringify(st));
  if (st.ready) break;
}
console.log('trying screenshot...');
try {
  await page.screenshot({ path: '/tmp/demo-frames/probe.png', timeout: 120000 });
  console.log('screenshot OK');
} catch (e) { console.log('screenshot FAILED:', String(e).slice(0, 300)); }
await browser.close();

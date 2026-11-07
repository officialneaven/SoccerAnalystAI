// Chụp frame render 2 clip Tackle: node, --disable-gpu, ?lite không cần.
// Chạy: node shot-tackle.cjs  (phục vụ từ http://127.0.0.1:8931/)
const { chromium } = require('/home/hatch/tools/pw/node_modules/playwright');

const SHOTS = [
  // clip 1: Soccer Tackle 1,75s — t=0 / 0,58 / 0,75 / 1,0 / 1,5
  ['Soccer Tackle.glb', 0.00, 'tackle1-t000.png'],
  ['Soccer Tackle.glb', 0.58, 'tackle1-t058.png'],
  ['Soccer Tackle.glb', 0.75, 'tackle1-t075.png'],
  ['Soccer Tackle.glb', 1.00, 'tackle1-t100.png'],
  ['Soccer Tackle.glb', 1.50, 'tackle1-t150.png'],
  // clip 2: Soccer Tackle (1) 4,58s — đầu / giữa / cuối (+2 điểm giữa chu kỳ lên-xuống)
  ['Soccer Tackle (1).glb', 0.00, 'tackle2-t000.png'],
  ['Soccer Tackle (1).glb', 1.50, 'tackle2-t150.png'],
  ['Soccer Tackle (1).glb', 2.29, 'tackle2-t229.png'],
  ['Soccer Tackle (1).glb', 3.00, 'tackle2-t300.png'],
  ['Soccer Tackle (1).glb', 4.50, 'tackle2-t450.png'],
];

(async () => {
  const browser = await chromium.launch({
    args: ['--disable-gpu', '--use-angle=swiftshader', '--no-sandbox'],
  });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('pageerror', (e) => console.log('PAGEERROR:', String(e).slice(0, 300)));
  page.on('console', (m) => { if (m.type() === 'error') console.log('CONSOLE:', m.text().slice(0, 300)); });
  for (const [file, t, out] of SHOTS) {
    const url = 'http://127.0.0.1:8931/cycles/cycle-pose-model-2026-11-07/render-tackle/render.html'
      + '?file=' + encodeURIComponent('../measure-fbx2gltf/' + file)
      + '&t=' + t;
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 120000 });
    try {
      await page.waitForFunction(() => window.__ready || window.__error, null, { timeout: 60000 });
    } catch (e) {
      console.log('TIMEOUT', out);
      continue;
    }
    const err = await page.evaluate(() => window.__error || null);
    if (err) { console.log('ERROR', out, err); continue; }
    await page.waitForTimeout(400);
    await page.screenshot({ path: out, timeout: 60000 });
    console.log('OK', out);
  }
  await browser.close();
})().catch((e) => { console.error('FATAL', e); process.exit(1); });

// Local verification of the deploy dir (served on 8893) before Cloudflare.
// Checks: page loads, timeline ready, no page errors, score updates,
// goal buttons exist, interpolation positions at fractional t.
import { chromium } from '/home/hatch/tools/pw/node_modules/playwright/index.mjs';
import fs from 'node:fs';

const OUT = '/home/hatch/workspace/SoccerAnalystAI/cloudflare-viewer/checks';
fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ args: ['--disable-gpu', '--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
page.on('requestfailed', (r) => errors.push('reqfail: ' + r.url() + ' ' + r.failure()?.errorText));

await page.goto('http://127.0.0.1:8893/', { waitUntil: 'networkidle', timeout: 120000 });
await page.waitForFunction(() => window.__demo && window.__demo.ready, null, { timeout: 120000 });
console.log('ready. status:', await page.locator('#status').textContent());
console.log('title:', await page.title());
console.log('goal buttons:', await page.locator('#goals button').count());
await page.screenshot({ path: OUT + '/check-t0.jpg' });

await page.evaluate(() => window.__demo.seek(135));
await page.waitForTimeout(1500);
await page.screenshot({ path: OUT + '/check-t135.jpg' });
console.log('t after seek135:', await page.evaluate(() => window.__demo.getT()));

await page.evaluate(() => window.__demo.seek(2000));
await page.waitForTimeout(1500);
console.log('score at t=2000 (expect MU 1-1 ARS):', await page.locator('#scorelabel').textContent());
console.log('tlabel:', await page.locator('#tlabel').textContent());
await page.screenshot({ path: OUT + '/check-t2000.jpg' });

await page.evaluate(() => window.__demo.seek(100.5));
await page.waitForTimeout(1500);
await page.screenshot({ path: OUT + '/check-t100p5.jpg' });
console.log('t after seek100.5:', await page.evaluate(() => window.__demo.getT()));

console.log('ERRORS:', errors.length ? errors.join('\n') : 'none');
await browser.close();

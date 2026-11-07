// One-shot live verification of the deployed Cloudflare viewer.
import { chromium } from '/home/hatch/tools/pw/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const OUT = '/home/hatch/workspace/SoccerAnalystAI/cloudflare-viewer/checks';
const browser = await chromium.launch({ args: ['--disable-gpu', '--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
await page.goto('https://soccer-sim-viewer.dannytran-onthego.workers.dev/', { waitUntil: 'networkidle', timeout: 180000 });
await page.waitForFunction(() => window.__demo && window.__demo.ready, null, { timeout: 180000 });
console.log('title:', await page.title());
console.log('status:', await page.locator('#status').textContent());
console.log('goal buttons:', await page.locator('#goals button').count());
console.log('warn:', await page.locator('.warn').textContent());
await page.screenshot({ path: OUT + '/live-t0.jpg' });
console.log('ERRORS:', errors.length ? errors.join('\n') : 'none');
await browser.close();

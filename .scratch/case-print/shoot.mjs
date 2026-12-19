// Saves a Case in the Cascade, held and turned to its back, against a running dev server:
// node .scratch/case-print/shoot.mjs <url> <project-slug> <index in the Cascade, from 0>
import { chromium } from '@playwright/test';
const [url, slug, index = '0'] = process.argv.slice(2);
const out = (name) => `.scratch/case-print/screenshots/${name}-${slug}.png`;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
page.on('console', (m) => m.type() === 'error' && console.error(m.text().slice(0, 300)));
page.on('pageerror', (e) => console.error(String(e).slice(0, 300)));
await page.addInitScript(() => { window.__noLoadingScreen = true; });
await page.goto(url);
const canvas = page.locator('#journey canvas[aria-hidden="true"]');
await canvas.waitFor({ state: 'attached', timeout: 90_000 });
await page.evaluate((step) => {
  const top = document.querySelector('#journey').getBoundingClientRect().top + window.scrollY;
  window.scrollTo(0, top + step * window.innerHeight * 0.7);
}, Number(index));
const state = (s) => page.waitForFunction((s) => document.querySelector('#journey canvas[aria-hidden="true"]').dataset.case === s, s);
const yaw = async () => Number((await canvas.getAttribute('data-turn')).split(' ')[0]);
const dragX = async (from, to) => {
  await page.mouse.move(1280 * from, 24);
  await page.mouse.down();
  await page.mouse.move(1280 * to, 24, { steps: 8 });
  await page.mouse.up();
};
await page.waitForTimeout(4000);
await page.screenshot({ path: out('cascade') });
await page.mouse.click(1280 * 0.477, 800 * 0.475);
await state('held');
await page.waitForTimeout(2500);
await page.screenshot({ path: out('held') });
// One drag says how many degrees a pixel turns; the second lands on 180.
await dragX(0.2, 0.4);
const perPixel = (await yaw()) / (1280 * 0.2);
const left = (180 - (await yaw())) / perPixel / 1280;
for (let rest = left; rest > 0.001; rest -= 0.8) await dragX(0.1, 0.1 + Math.min(rest, 0.8));
console.log('yaw', await yaw());
await page.waitForTimeout(2500);
await page.screenshot({ path: out('held-back') });
await browser.close();

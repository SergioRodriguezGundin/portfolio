// Takes the README's pictures and its video from the site, raw: no frame, no backdrop.
//
//   node scripts/readme/capture.ts [stills|video|small-video|all]
//
// `small-video` is the same tour at 1280 x 720 and under GitHub's 10 MB for an attached video.
//
// It serves the production build in `dist/` itself, so build first (`pnpm build`). Not the
// published site: Vercel's security checkpoint turns an automated browser away.
// Everything is written to `.scratch/readme/raw/`, which git ignores: the README's own pictures, in
// `docs/readme/`, are these with a frame put around them by hand.
import { chromium, type Page } from '@playwright/test';
import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';

const what = process.argv[2] ?? 'all';
const port = 4323;
const address = `http://localhost:${port}`;
const out = '.scratch/readme/raw';

const DESKTOP = { width: 1920, height: 1080 };
const MOBILE = { width: 390, height: 844 };

// A real graphics card draws the scene as a visitor sees it; without a window it is drawn in software.
const CHROME = { channel: 'chrome', headless: false, args: ['--hide-scrollbars'] };
/** The project whose Case is held and opened. */
const HELD = 'La Liga Fantasy';

const pause = (ms: number) => new Promise((done) => setTimeout(done, ms));
/** Slow at both ends. */
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

/** Opens the site and waits until the Loading screen has left and Journey is the Cascade. */
async function open(page: Page) {
  await page.goto(address);
  await page.locator('#journey[data-cascade]').waitFor({ state: 'attached', timeout: 60_000 });
  await page.locator('[data-loading-screen]').waitFor({ state: 'hidden', timeout: 60_000 });
}

/** Scrolls the page to so many screens from its top, over `ms`, as a hand on a wheel would. */
async function scrollTo(page: Page, screens: number, ms: number) {
  await page.evaluate(
    ([screens, ms]) =>
      new Promise<void>((done) => {
        const from = window.scrollY;
        const to = screens * window.innerHeight;
        const began = performance.now();
        const step = (now: number) => {
          const t = Math.min(1, (now - began) / ms);
          const eased = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
          window.scrollTo(0, from + (to - from) * eased);
          if (t < 1) requestAnimationFrame(step);
          else done();
        };
        requestAnimationFrame(step);
      }),
    [screens, ms],
  );
}

/** Where the pointer is, so each move starts from where the last one ended. */
let at = { x: 0, y: 0 };

/** Moves the pointer to a point over `ms`, along a slight arc, slow at both ends. */
async function glide(page: Page, x: number, y: number, ms: number, arc = 0) {
  const from = at;
  const began = Date.now();
  for (;;) {
    const t = Math.min(1, (Date.now() - began) / ms);
    const e = ease(t);
    const lift = Math.sin(Math.PI * e) * arc;
    await page.mouse.move(from.x + (x - from.x) * e, from.y + (y - from.y) * e - lift);
    if (t === 1) break;
    await pause(8);
  }
  at = { x, y };
}

/** The state of the front Case, as the scene writes it on its canvas. */
const caseIs = (page: Page, state: 'held' | 'open') =>
  page.locator(`#journey canvas[data-case="${state}"]`).waitFor({ state: 'attached', timeout: 30_000 });

/** The middle of the room the Held Case has: between the Index and the Details card. */
async function heldCase(page: Page) {
  return page.evaluate(() => {
    const index = document.querySelector('[data-index]')!.getBoundingClientRect();
    const card = document.querySelector('[data-card]')!.getBoundingClientRect();
    const wide = innerWidth >= 768;
    return wide
      ? { x: (index.right + card.left) / 2, y: innerHeight / 2 }
      : { x: innerWidth / 2, y: (index.bottom + card.top) / 2 };
  });
}

/** A pointer drawn on the page: a recording does not show the real one. */
async function drawPointer(page: Page) {
  await page.evaluate(() => {
    const pointer = document.createElement('div');
    pointer.innerHTML =
      '<svg width="28" height="28" viewBox="0 0 24 24"><path d="M5 3l14 8-6 1.5L10 19z" fill="#fff" stroke="#111" stroke-width="1.5" stroke-linejoin="round"/></svg>';
    pointer.style.cssText = 'position:fixed;left:0;top:0;z-index:2147483647;pointer-events:none;translate:-100px -100px';
    document.body.append(pointer);
    addEventListener('pointermove', (event) => {
      pointer.style.translate = `${event.clientX - 5}px ${event.clientY - 3}px`;
    });
  });
}

async function stills() {
  const browser = await chromium.launch(CHROME);

  const desktop = await browser.newPage({ viewport: DESKTOP, deviceScaleFactor: 2 });
  await open(desktop);
  await pause(3000);
  // The pointer over the Grid, for its halo.
  at = { x: 300, y: 900 };
  await glide(desktop, 520, 760, 600);
  await desktop.screenshot({ path: `${out}/desktop-intro.png` });

  await scrollTo(desktop, 1, 1200);
  await glide(desktop, 1500, 250, 400);
  await pause(2500);
  await desktop.screenshot({ path: `${out}/desktop-cascade.png` });

  await desktop.locator('[data-index] button', { hasText: HELD }).click();
  await pause(1500);
  await scrollTo(desktop, 2, 1500);
  await caseIs(desktop, 'held');
  await pause(1500);
  await desktop.screenshot({ path: `${out}/desktop-held.png` });
  const held = await heldCase(desktop);
  await desktop.mouse.click(held.x, held.y);
  await caseIs(desktop, 'open');
  // The pointer over the Disc moves its Sheen.
  at = held;
  await glide(desktop, held.x + 140, held.y - 60, 600);
  await pause(1500);
  await desktop.screenshot({ path: `${out}/desktop-open.png` });
  await desktop.close();

  const mobile = await browser.newPage({ viewport: MOBILE, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  await open(mobile);
  await pause(3000);
  await mobile.screenshot({ path: `${out}/mobile-intro.png` });
  await scrollTo(mobile, 1, 1200);
  await pause(2500);
  await mobile.screenshot({ path: `${out}/mobile-cascade.png` });
  await mobile.locator('[data-index] button', { hasText: HELD }).tap();
  await pause(1500);
  await scrollTo(mobile, 2, 1500);
  await caseIs(mobile, 'held');
  await pause(1500);
  await mobile.screenshot({ path: `${out}/mobile-held.png` });
  await mobile.close();

  await browser.close();
}

async function video(file: string, size: { width: number; height: number }, fps: number) {
  const browser = await chromium.launch(CHROME);
  const page = await browser.newPage({ viewport: DESKTOP });
  await open(page);
  await drawPointer(page);
  at = { x: 240, y: 1000 };
  await page.mouse.move(at.x, at.y);

  await page.screencast.start({ path: `${out}/${file}`, size, quality: 100, fps });

  // 1. Intro makes its entrance; the pointer crosses the Grid and the Ribbon.
  await pause(1300);
  await glide(page, 620, 620, 1000, 60);
  await glide(page, 1380, 300, 1100, -80);
  await pause(300);

  // 2. The Passage to Journey: the Cascade arrives.
  await scrollTo(page, 1, 2000);
  await pause(700);

  // 3. Down the Index, a Case at a time, to the one that will be held.
  const entries = page.locator('[data-index] button');
  const names = await entries.locator('[data-title]').allTextContents();
  for (let i = 1; i <= names.indexOf(HELD); i++) {
    const box = (await entries.nth(i).boundingBox())!;
    await glide(page, box.x + 90, box.y + 22, 400, 10);
    await page.mouse.down();
    await page.mouse.up();
    await pause(names[i] === HELD ? 1100 : 650);
  }

  // 4. The Approach: the Active Case comes out of the Cascade, and its Details card arrives.
  const held = await heldCase(page);
  await Promise.all([scrollTo(page, 2, 2100), glide(page, held.x + 150, held.y + 40, 1800, 30)]);
  await caseIs(page, 'held');
  await pause(700);

  // 5. A drag turns it round, past its Back cover; a click opens it, and the pointer moves the Disc's Sheen.
  await page.mouse.down();
  await glide(page, held.x - 243, held.y + 20, 1300);
  await pause(600);
  await glide(page, held.x - 635, held.y + 40, 1300);
  await page.mouse.up();
  await pause(300);
  await glide(page, held.x, held.y, 600, 20);
  await page.mouse.down();
  await page.mouse.up();
  await caseIs(page, 'open');
  // The open Case lies with its Disc to the right of where the closed one stood.
  await glide(page, held.x + 330, held.y - 90, 900, 20);
  await glide(page, held.x + 170, held.y + 70, 1100, -20);
  await pause(700);

  await page.screencast.stop();
  await browser.close();
}

await mkdir(out, { recursive: true });
// Node directly: through pnpm, Windows leaves the server running after it is told to stop.
const server = spawn(process.execPath, ['node_modules/astro/astro.js', 'preview', '--port', String(port)], { stdio: 'ignore' });
try {
  for (let tries = 0; ; tries++) {
    if (await fetch(address).then((response) => response.ok, () => false)) break;
    if (tries > 100) throw new Error(`Nothing is served at ${address}`);
    await pause(200);
  }
  if (what === 'stills' || what === 'all') await stills();
  if (what === 'video' || what === 'all') await video('tour.webm', DESKTOP, 60);
  if (what === 'small-video') await video('tour-small.webm', { width: 1280, height: 720 }, 30);
} finally {
  server.kill();
}

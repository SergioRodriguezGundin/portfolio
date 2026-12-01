import { expect, test, type Page } from '@playwright/test';

// Most recent first. The literals are the spec's, not read from the content.
const names = ['Fanship', 'Celonis', 'Dixper', 'La Liga Fantasy', 'Bankinter', 'Dreamfit'];

const journeyOf = (page: Page) => page.getByRole('region', { name: 'Journey' });
const activeEntry = (page: Page) => journeyOf(page).locator('article[aria-current="true"]');
/** The 3D scene's canvas, which says where the Active Case is: in the Cascade or held. */
const sceneCanvas = (page: Page) => journeyOf(page).locator('canvas[aria-hidden="true"]');
const expectCase = (page: Page, state: 'cascade' | 'held') =>
  expect(sceneCanvas(page)).toHaveAttribute('data-case', state);
const expectActive = (page: Page, index: number) =>
  expect(activeEntry(page).getByRole('heading')).toHaveText(names[index]);

/** Scrolls the page to a scroll step of Journey: 0 is its top, and a step is 70% of the viewport height. */
async function scrollToStep(page: Page, step: number) {
  await page.evaluate((step) => {
    const top = document.querySelector('#journey')!.getBoundingClientRect().top + window.scrollY;
    window.scrollTo(0, top + step * window.innerHeight * 0.7);
  }, step);
}

/** How far the page has scrolled into Journey, in pixels. */
const scrolledInto = (page: Page) =>
  page.evaluate(() => -document.querySelector('#journey')!.getBoundingClientRect().top);

// Points of the stage with the first Case active, as fractions of the viewport. Read off the
// scene's framing on each screen size.
/** On the Active Case, in the Cascade and held. */
const onActive = (isMobile: boolean) => (isMobile ? { x: 0.48, y: 0.333 } : { x: 0.477, y: 0.475 });
/** On a Case behind the first one, and which Case it is. */
const onBehind = (isMobile: boolean) => (isMobile ? { x: 0.02, y: 0.35, index: 2 } : { x: 0.173, y: 0.5, index: 1 });
/** Clear paper above the Cascade, away from the details card and from the Held Case. */
const OUTSIDE = { x: 0.5, y: 0.03 };

async function click(page: Page, point: { x: number; y: number }) {
  const { width, height } = page.viewportSize()!;
  await page.mouse.click(width * point.x, height * point.y);
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  // The scene's code is fetched late, so allow it time.
  await expect(sceneCanvas(page)).toBeAttached({ timeout: 20_000 });
  await scrollToStep(page, 0);
  await expectActive(page, 0);
  // The scene draws only what it has been seen to show.
  await page.waitForTimeout(500);
});

test('a click on the Active Case picks it up', async ({ page, isMobile }) => {
  await expectCase(page, 'cascade');
  await click(page, onActive(isMobile));
  await expectCase(page, 'held');
  await expectActive(page, 0);
});

test('a click on a Case that is not active only moves the Cascade to it', async ({ page, isMobile }) => {
  const behind = onBehind(isMobile);
  await click(page, behind);
  await expectActive(page, behind.index);
  await expectCase(page, 'cascade');
});

test.describe('with a Case held', () => {
  test.beforeEach(async ({ page, isMobile }) => {
    await click(page, onActive(isMobile));
    await expectCase(page, 'held');
    // Until the Case has reached its held pose, in the foreground.
    await page.waitForTimeout(900);
  });

  test('Esc puts it back', async ({ page }) => {
    await page.keyboard.press('Escape');
    await expectCase(page, 'cascade');
    await expectActive(page, 0);
  });

  test('a click on it does not put it back', async ({ page, isMobile }) => {
    await click(page, onActive(isMobile));
    await page.waitForTimeout(300);
    await expectCase(page, 'held');
  });

  test('a click outside it puts it back', async ({ page }) => {
    await click(page, OUTSIDE);
    await expectCase(page, 'cascade');
  });

  test('a click on another Case puts it back and does not move the Cascade', async ({ page, isMobile }) => {
    await click(page, onBehind(isMobile));
    await expectCase(page, 'cascade');
    // A move to that Case would be a smooth scroll of a step or more.
    await page.waitForTimeout(700);
    await expectActive(page, 0);
    expect(Math.abs(await scrolledInto(page))).toBeLessThanOrEqual(1);
  });

  test('scrolling puts it back, and the page scrolls', async ({ page }) => {
    await scrollToStep(page, 1);
    await expectCase(page, 'cascade');
    await expectActive(page, 1);
  });

  test('an arrow key puts it back and moves the Cascade', async ({ page }) => {
    await page.keyboard.press('ArrowRight');
    await expectCase(page, 'cascade');
    await expectActive(page, 1);
  });

  test('crossing the mobile width puts it back', async ({ page, isMobile }) => {
    const { height } = page.viewportSize()!;
    await page.setViewportSize({ width: isMobile ? 1280 : 375, height });
    await expectCase(page, 'cascade');
  });

  test('leaving the section puts it back', async ({ page }) => {
    // Straight to the top of the page, where Journey is off screen.
    await page.evaluate(() => window.scrollTo(0, 0));
    await expectCase(page, 'cascade');
  });
});

test('over the Active Case the cursor is a hand, and nowhere else on the stage', async ({ page, isMobile }) => {
  test.skip(isMobile, 'a finger has no cursor');
  const { width, height } = page.viewportSize()!;
  const stage = journeyOf(page).locator('[data-stage]');
  const active = onActive(isMobile);

  await page.mouse.move(width * active.x, height * active.y);
  await expect(stage).toHaveCSS('cursor', 'pointer');
  await page.mouse.move(width * OUTSIDE.x, height * OUTSIDE.y);
  await expect(stage).toHaveCSS('cursor', 'auto');
});

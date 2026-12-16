import { expect, test, type Page } from './opened';

// The Approach: Journey is two screens long, and the scroll from the first to the second brings
// the Active Case out of the Cascade to be the Held Case. No test here fixes where the Case is on
// its way: that is tuned by eye.

// Most recent first. The literals are the spec's, not read from the content.
const names = ['Fanship', 'Celonis', 'Dixper', 'La Liga Fantasy', 'Bankinter', 'Dreamfit'];

const journeyOf = (page: Page) => page.getByRole('region', { name: 'Journey' });
const activeEntry = (page: Page) => journeyOf(page).locator('article[aria-current="true"]');
/** The 3D scene's canvas, which says where the Active Case is: in the Cascade, held or open. */
const sceneCanvas = (page: Page) => journeyOf(page).locator('canvas[aria-hidden="true"]');
const expectCase = (page: Page, state: 'cascade' | 'held' | 'open') =>
  expect(sceneCanvas(page)).toHaveAttribute('data-case', state);
const expectActive = (page: Page, index: number) =>
  expect(activeEntry(page).getByRole('heading')).toHaveText(names[index]);

/** Scrolls the page to a point of Journey, in screens from its top: 0 is the first screen, 1 the second. */
async function scrollToJourney(page: Page, screens = 0) {
  await page.evaluate((screens) => {
    const top = document.querySelector('#journey')!.getBoundingClientRect().top + window.scrollY;
    window.scrollTo(0, top + screens * window.innerHeight);
  }, screens);
}

/** How far the page has scrolled into Journey, in pixels. */
const scrolledInto = (page: Page) =>
  page.evaluate(() => -document.querySelector('#journey')!.getBoundingClientRect().top);

/** Where the Case that is out of the Cascade is drawn, once it has stopped moving; '' with none out. */
async function restingBox(page: Page) {
  let last: string | null = null;
  let box = '';
  await expect
    .poll(
      async () => {
        box = (await sceneCanvas(page).getAttribute('data-case-box')) ?? '';
        // Still, give or take the float.
        const still = last !== null && (box === last || (box !== '' && last !== '' && apart(box, last) <= FLOAT));
        last = box;
        return still;
      },
      { timeout: 45_000, intervals: [300] },
    )
    .toBe(true);
  return box;
}

/**
 * How far apart two such boxes are: the furthest any edge has moved, in pixels. In its place in
 * the Cascade the Case floats, so on its way it is never quite still: a pixel or two is no move.
 */
function apart(a: string, b: string) {
  const edges = (box: string) => box.split(' ').map(Number);
  return Math.max(...edges(a).map((edge, i) => Math.abs(edge - edges(b)[i])));
}
const FLOAT = 3;
const MOVED = 6;

/** On the Active Case in the Cascade and held, with the first Case active, as fractions of the viewport. */
const onActive = (isMobile: boolean) => (isMobile ? { x: 0.48, y: 0.2 } : { x: 0.477, y: 0.475 });

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  // The scene's code is fetched late, so allow it time.
  await expect(sceneCanvas(page)).toBeAttached({ timeout: 20_000 });
  await scrollToJourney(page);
  await expectActive(page, 0);
  // The scene draws only what it has been seen to show.
  await page.waitForTimeout(500);
});

test('Journey is two screens long, and the page scrolls on to the next section after the second', async ({ page }) => {
  const { height } = page.viewportSize()!;
  expect(Math.abs((await journeyOf(page).boundingBox())!.height - 2 * height)).toBeLessThanOrEqual(1);
  await expect(sceneCanvas(page)).toBeInViewport({ ratio: 0.99 });

  // The stage stays on screen through the Approach.
  await scrollToJourney(page, 1);
  await expect(sceneCanvas(page)).toBeInViewport({ ratio: 0.99 });

  await scrollToJourney(page, 2);
  await expect(async () => {
    const about = (await page.getByRole('region', { name: 'About' }).boundingBox())!;
    expect(Math.abs(about.y)).toBeLessThanOrEqual(1);
  }).toPass();
  await expect(sceneCanvas(page)).not.toBeInViewport();
});

test('on the first screen the Active Case is in the Cascade, and on the second it is held', async ({ page }) => {
  await expectCase(page, 'cascade');
  await scrollToJourney(page, 1);
  await expectCase(page, 'held');
  await expectActive(page, 0);
  await scrollToJourney(page, 0);
  await expectCase(page, 'cascade');
  await expectActive(page, 0);
});

test('the Approach follows the scroll: stopping halfway leaves the Case halfway, and scrolling back undoes it', async ({ page }) => {
  const { height } = page.viewportSize()!;
  expect(await restingBox(page)).toBe('');

  await scrollToJourney(page, 0.5);
  const halfway = await restingBox(page);
  expect(halfway).not.toBe('');
  // No snapping: left alone, the page and the Case stay where they are, and the Case is not held.
  await page.waitForTimeout(700);
  expect(Math.abs((await scrolledInto(page)) - height / 2)).toBeLessThanOrEqual(1);
  expect(apart(await restingBox(page), halfway)).toBeLessThanOrEqual(FLOAT);
  await expectCase(page, 'cascade');

  await scrollToJourney(page, 0.25);
  const earlier = await restingBox(page);
  expect(apart(earlier, halfway)).toBeGreaterThan(MOVED);
  await scrollToJourney(page, 1);
  await expectCase(page, 'held');
  expect(apart(await restingBox(page), earlier)).toBeGreaterThan(MOVED);

  // Back at the same point of the scroll, the Case is at the same point of its way.
  await scrollToJourney(page, 0.5);
  await expectCase(page, 'cascade');
  expect(apart(await restingBox(page), halfway)).toBeLessThanOrEqual(FLOAT);
  await scrollToJourney(page, 0);
  expect(await restingBox(page)).toBe('');
});

test('a click on the Active Case scrolls the page to the second screen', async ({ page, isMobile }) => {
  const { width, height } = page.viewportSize()!;
  const point = onActive(!!isMobile);
  await page.mouse.click(width * point.x, height * point.y);
  await expect
    .poll(async () => Math.abs((await scrolledInto(page)) - height), { timeout: 30_000 })
    .toBeLessThanOrEqual(1);
  await expectCase(page, 'held');
  await expectActive(page, 0);
});

test('the left and right arrow keys do not change the Active Case on its way between the two screens', async ({ page }) => {
  await page.keyboard.press('ArrowRight');
  await expectActive(page, 1);
  // Past the first screen, and short of where the Case is held: there the keys relieve it (`relief.spec.ts`).
  await scrollToJourney(page, 0.7);
  await expectCase(page, 'cascade');
  for (const key of ['ArrowRight', 'ArrowLeft']) {
    await page.keyboard.press(key);
    await page.waitForTimeout(300);
    await expectActive(page, 1);
  }
});

test('a sideways drag on the second screen does not change the Active Case', async ({ page }) => {
  const { width, height } = page.viewportSize()!;
  await scrollToJourney(page, 1);
  await expectCase(page, 'held');
  // Clear paper near the top of the stage, under the Index's row of a narrow screen.
  await page.mouse.move(width * 0.6, height * 0.12);
  await page.mouse.down();
  await page.mouse.move(width * 0.6 - 120, height * 0.12 + 10, { steps: 5 });
  await page.mouse.up();
  await page.waitForTimeout(300);
  await expectActive(page, 0);
});

test('all six projects\x27 text stays in the accessibility tree on both screens', async ({ page }) => {
  const journey = journeyOf(page);
  for (const screens of [0, 1]) {
    await scrollToJourney(page, screens);
    await expectCase(page, screens ? 'held' : 'cascade');
    await expect(journey.getByRole('heading')).toHaveText(names);
    await expect(journey.getByRole('article')).toHaveCount(names.length);
    await expect(journey.getByRole('list', { name: 'Key ideas' })).toHaveCount(names.length);
    await expect(journey.getByRole('list', { name: 'Stack' })).toHaveCount(names.length);
    await expect(journey.getByRole('list', { name: 'Milestones' })).not.toHaveCount(0);
  }
});

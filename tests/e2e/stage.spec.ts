import { expect, test, type Locator, type Page } from './opened';

// The Stage and the scale (ADR 0003) are for wide screens: a narrow one is laid out as ever.
test.skip(({ isMobile }) => isMobile, 'A narrow screen has no Stage of its own');

const journeyOf = (page: Page) => page.getByRole('region', { name: 'Journey' });
const sceneCanvas = (page: Page) => journeyOf(page).locator('canvas[aria-hidden="true"]');
const nameHeading = (page: Page) => page.getByRole('heading', { level: 1 });
const connectRing = (page: Page) => page.locator('[data-connect-ring]');

/** Scrolls the page to a point of Journey, in screens from its top: 0 is the first screen, 1 the second. */
async function scrollToJourney(page: Page, screens = 0) {
  await page.evaluate((screens) => {
    const top = document.querySelector('#journey')!.getBoundingClientRect().top + window.scrollY;
    window.scrollTo(0, top + screens * window.innerHeight);
  }, screens);
}

/** The Stage's left and right edges on a screen of this size: centred, and twice its height at the widest. */
function stageOf({ width, height }: { width: number; height: number }) {
  const stageWidth = Math.min(width, 2 * height);
  return { left: (width - stageWidth) / 2, right: (width + stageWidth) / 2 };
}

async function expectInside(part: Locator, stage: { left: number; right: number }) {
  await expect(async () => {
    const box = (await part.boundingBox())!;
    // The page's scrollbar takes a few pixels from the width the Stage is centred in.
    expect(box.x).toBeGreaterThanOrEqual(stage.left - 20);
    expect(box.x + box.width).toBeLessThanOrEqual(stage.right + 20);
  }).toPass();
}

// The proportions of an ultrawide monitor and of a wider one still, at sizes the scene is quick to
// draw at here: the Stage is a matter of proportion, and the scale has tests of its own below.
for (const screen of [
  { width: 1920, height: 800 },
  { width: 2400, height: 800 },
]) {
  test(`on a ${screen.width} by ${screen.height} screen the content keeps to the Stage and the Grid covers the screen`, async ({ page }) => {
    await page.setViewportSize(screen);
    await page.goto('/');
    const stage = stageOf(screen);

    await expectInside(nameHeading(page), stage);
    await expectInside(page.locator('[data-role-sticker]'), stage);
    await expectInside(connectRing(page), stage);
    // The Name heading is at the Stage's left edge, not at the screen's.
    expect((await nameHeading(page).boundingBox())!.x).toBeGreaterThan(stage.left);

    const grid = (await page.locator('canvas[data-grid]').boundingBox())!;
    expect(grid.x).toBe(0);
    expect(grid.width).toBeGreaterThan(screen.width - 20);

    await expect(sceneCanvas(page)).toBeAttached({ timeout: 20_000 });
    await scrollToJourney(page);
    await expectInside(journeyOf(page).locator('[data-index]'), stage);
    // The scene itself is not kept to the Stage: the Cascade runs on past its edges.
    expect((await sceneCanvas(page).boundingBox())!.width).toBeGreaterThan(screen.width - 20);

    await scrollToJourney(page, 1);
    const card = journeyOf(page).locator('[data-card]');
    await expect(card).toHaveCSS('opacity', '1');
    await expectInside(card, stage);
  });
}

test('a screen half as large again as a full-HD browser window shows everything half as large again', async ({ page }) => {
  const sizes = async () => ({
    heading: await nameHeading(page).evaluate((el) => parseFloat(getComputedStyle(el).fontSize)),
    ring: (await connectRing(page).boundingBox())!.width,
    headingLeft: (await nameHeading(page).boundingBox())!.x,
  });

  await page.setViewportSize({ width: 1920, height: 950 });
  await page.goto('/');
  const reference = await sizes();
  expect(reference.heading).toBeCloseTo(51, 1);
  expect(reference.ring).toBeCloseTo(136, 1);

  await page.setViewportSize({ width: 2880, height: 1425 });
  const larger = await sizes();
  expect(larger.heading).toBeCloseTo(1.5 * reference.heading, 1);
  expect(larger.ring).toBeCloseTo(1.5 * reference.ring, 1);
  // Its place grows as much, but for the scrollbar's share.
  expect(Math.abs(larger.headingLeft - 1.5 * reference.headingLeft)).toBeLessThan(20);
});

test('the Grid is drawn at the scale: its squares are half as large again on a screen half as large again', async ({ page }) => {
  await page.setViewportSize({ width: 2880, height: 1425 });
  await page.goto('/');
  const grid = page.locator('canvas[data-grid]');
  await expect(grid).toHaveAttribute('data-grid', 'ready');
  // The squares at rest stand every 12 pixels, not every 8: one around (6, 6), and none around
  // (12, 12), nor at (3, 3) where one of a Grid that was not scaled would be.
  const inked = await grid.evaluate((canvas: HTMLCanvasElement) => {
    const dpr = canvas.width / canvas.clientWidth;
    const alphaAt = (x: number, y: number) =>
      canvas.getContext('2d')!.getImageData(Math.round(x * dpr), Math.round(y * dpr), 1, 1).data[3];
    return { centre: alphaAt(6, 6), corner: alphaAt(12, 12), oldCentre: alphaAt(3, 3) };
  });
  expect(inked.centre).toBeGreaterThan(0);
  expect(inked.corner).toBe(0);
  expect(inked.oldCentre).toBe(0);
});

test('a screen that is larger one way only is not scaled', async ({ page }) => {
  // A monitor turned upright, and a wide but short window.
  for (const screen of [
    { width: 1080, height: 1920 },
    { width: 2560, height: 900 },
  ]) {
    await page.setViewportSize(screen);
    await page.goto('/');
    await expect(nameHeading(page)).toHaveCSS('font-size', '51px');
  }
});

test('on a screen no wider than twice its height the Stage is the whole screen', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  expect((await nameHeading(page).boundingBox())!.x).toBe(48);
});

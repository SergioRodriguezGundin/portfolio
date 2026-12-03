import { expect, test, type Page } from '@playwright/test';

// Most recent first. The literals are the spec's, not read from the content.
const names = ['Fanship', 'Celonis', 'Dixper', 'La Liga Fantasy', 'Bankinter', 'Dreamfit'];
const LAST = names.length - 1;

const journeyOf = (page: Page) => page.getByRole('region', { name: 'Journey' });
/** The entry the section marks as the Active Case's. */
const activeEntry = (page: Page) => journeyOf(page).locator('article[aria-current="true"]');
/** The 3D scene's canvas; the flat Covers are canvases too, but they are images to assistive technology. */
const sceneCanvas = (page: Page) => journeyOf(page).locator('canvas[aria-hidden="true"]');

/** Waits for Journey to upgrade to the Shelf. The scene's code is fetched late, so allow it time. */
const upgraded = (page: Page) => expect(sceneCanvas(page)).toBeAttached({ timeout: 20_000 });

/** Brings Journey's top to the top of the screen, past its Passage. */
async function scrollToJourney(page: Page) {
  await page.evaluate(() => document.querySelector('#journey')!.scrollIntoView({ behavior: 'instant' }));
}

async function expectActive(page: Page, index: number) {
  await expect(activeEntry(page)).toHaveCount(1);
  await expect(activeEntry(page).getByRole('heading')).toHaveText(names[index]);
  await expect(journeyOf(page).getByText(`0${index + 1} / 06`)).toBeVisible();
}

type Box = { left: number; top: number; right: number; bottom: number };
/**
 * Where each Case stands on the Shelf, as the scene last drew it, once it has stopped moving: the
 * box around it on the canvas, in pixels. The stage fills the screen, so these are the viewport's.
 */
async function shelfBoxes(page: Page): Promise<Box[]> {
  let last = '';
  await expect
    .poll(
      async () => {
        const said = (await sceneCanvas(page).getAttribute('data-shelf-boxes')) ?? '';
        const still = said !== '' && said === last;
        last = said;
        return still;
      },
      { timeout: 45_000, intervals: [300] },
    )
    .toBe(true);
  return last.split(',').map((box) => {
    const [left, top, right, bottom] = box.trim().split(' ').map(Number);
    return { left, top, right, bottom };
  });
}
const widthOf = (box: Box) => box.right - box.left;
/** Moves the mouse to the middle of a Case on the Shelf. */
async function hover(page: Page, index: number) {
  const box = (await shelfBoxes(page))[index];
  await page.mouse.move((box.left + box.right) / 2, (box.top + box.bottom) / 2, { steps: 4 });
}

test.describe('with 3D available and no reduced-motion preference', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await upgraded(page);
    await scrollToJourney(page);
  });

  test('on arrival Fanship\x27s Case is the Active Case', async ({ page }) => {
    await expectActive(page, 0);
  });

  test('the six Cases stand in one row, Fanship on the left, whole on screen and none repeated', async ({ page }) => {
    const boxes = await shelfBoxes(page);
    const { width, height } = page.viewportSize()!;
    expect(boxes).toHaveLength(names.length);
    for (const [i, box] of boxes.entries()) {
      expect(box.left, names[i]).toBeGreaterThanOrEqual(0);
      expect(box.right, names[i]).toBeLessThanOrEqual(width);
      expect(box.top, names[i]).toBeGreaterThanOrEqual(0);
      expect(box.bottom, names[i]).toBeLessThanOrEqual(height);
      if (i > 0) expect(box.left, names[i]).toBeGreaterThan(boxes[i - 1].left);
    }
    // One row: every Case shares the height of the others.
    for (const box of boxes) {
      expect(box.top).toBeLessThan(boxes[0].bottom);
      expect(box.bottom).toBeGreaterThan(boxes[0].top);
    }
  });

  test('the Active Case faces the visitor and the others stand spine-on', async ({ page }) => {
    const boxes = await shelfBoxes(page);
    for (const i of names.keys()) {
      if (i > 0) expect(widthOf(boxes[0])).toBeGreaterThan(widthOf(boxes[i]) * 2);
    }
  });

  test('hovering a Case makes it the Active Case, turned to face, and the last one stays when the pointer leaves', async ({ page, isMobile }) => {
    test.skip(isMobile, 'a finger has no pointer to hover with');
    await hover(page, 3);
    await expectActive(page, 3);
    const boxes = await shelfBoxes(page);
    expect(widthOf(boxes[3])).toBeGreaterThan(widthOf(boxes[0]) * 2);

    // Off the Shelf, onto clear paper at the top of the stage.
    await page.mouse.move(page.viewportSize()!.width / 2, 5, { steps: 4 });
    await page.waitForTimeout(500);
    await expectActive(page, 3);

    await hover(page, LAST);
    await expectActive(page, LAST);
  });

  test('only the gap moves: the row as a whole stays where it is', async ({ page, isMobile }) => {
    test.skip(isMobile, 'a finger has no pointer to hover with');
    await hover(page, 1);
    await expectActive(page, 1);
    const before = await shelfBoxes(page);
    await hover(page, 4);
    await expectActive(page, 4);
    const after = await shelfBoxes(page);
    expect(Math.abs(after[0].left - before[0].left)).toBeLessThanOrEqual(2);
    expect(Math.abs(after[LAST].right - before[LAST].right)).toBeLessThanOrEqual(2);
  });

  test('Journey is one screen tall', async ({ page }) => {
    const box = (await journeyOf(page).boundingBox())!;
    expect(Math.abs(box.height - page.viewportSize()!.height)).toBeLessThanOrEqual(1);
  });

  test('the scroll chooses nothing', async ({ page, isMobile }) => {
    test.skip(isMobile, 'a finger has no pointer to hover with');
    await hover(page, 2);
    await expectActive(page, 2);
    await page.mouse.wheel(0, 200);
    await page.waitForTimeout(500);
    await page.evaluate(() => window.scrollBy(0, -200));
    await page.waitForTimeout(500);
    await expectActive(page, 2);
  });

  test('every entry stays in the accessibility tree and the canvas is hidden from it', async ({ page }) => {
    const journey = journeyOf(page);
    await expect(journey.getByRole('heading')).toHaveText(names);
    await expect(journey.getByRole('article')).toHaveCount(names.length);
    await expect(sceneCanvas(page)).toHaveCount(1);
    await expect(journey.locator('canvas:not([aria-hidden="true"]):not([role="img"])')).toHaveCount(0);
  });

  test('a Cover seen through the glass keeps its brand colour, untinted', async ({ page, isMobile }) => {
    // Fanship's brand colour, read at a point of its Cover's flat fill, as a fraction of the box
    // around the Case, that no reflection falls on. Read off the scene's framing on each screen size.
    const brand = [0x38, 0x5b, 0x8f];
    const clear = isMobile ? { x: 0.27, y: 0.6 } : { x: 0.8, y: 0.4 };
    const box = (await shelfBoxes(page))[0];
    await expect(sceneCanvas(page)).toHaveAttribute('data-glass', 'physical');

    const pixel = await page.screenshot({
      clip: {
        x: Math.round(box.left + (box.right - box.left) * clear.x),
        y: Math.round(box.top + (box.bottom - box.top) * clear.y),
        width: 1,
        height: 1,
      },
    });
    const seen = await page.evaluate(async (png) => {
      const image = new Image();
      image.src = `data:image/png;base64,${png}`;
      await image.decode();
      const context = new OffscreenCanvas(1, 1).getContext('2d')!;
      context.drawImage(image, 0, 0);
      return [...context.getImageData(0, 0, 1, 1).data.slice(0, 3)];
    }, pixel.toString('base64'));
    // Clear plastic reflects a twentieth of the light that reaches it, so the colour arrives a
    // shade darker. A tint, or a reflection of the studio's lights, would be tens of levels away.
    brand.forEach((level, channel) => expect(Math.abs(seen[channel] - level)).toBeLessThanOrEqual(4));
  });
});

test('a link to #journey lands on the section with Fanship\x27s Case active', async ({ page }) => {
  await page.goto('/#journey');
  await upgraded(page);
  await expectActive(page, 0);
  await expect(async () => {
    expect(Math.abs((await journeyOf(page).boundingBox())!.y)).toBeLessThanOrEqual(1);
  }).toPass();
});

/** Journey as the list: no canvas, every project and Cover on show, scrolling with the page. */
async function expectTheList(page: Page) {
  const journey = journeyOf(page);
  const covers = journey.getByRole('img', { name: /^Cover of/ });
  await expect(covers).toHaveCount(names.length);
  for (const i of names.keys()) await expect(covers.nth(i)).toHaveAttribute('data-cover', 'ready');

  await expect(sceneCanvas(page)).toHaveCount(0);
  await expect(activeEntry(page)).toHaveCount(0);
  await expect(journey.getByText('01 / 06')).toBeHidden();
  await expect(journey.getByRole('button')).toHaveCount(0);
  await expect(journey.getByRole('heading')).toHaveText(names);
  for (const i of names.keys()) {
    await expect(journey.getByRole('article').nth(i)).toHaveCSS('opacity', '1');
    await expect(covers.nth(i)).toBeVisible();
  }

  // Not held in place: the first entry scrolls away with the page.
  await scrollToJourney(page);
  const first = journey.getByRole('heading', { name: 'Fanship', exact: true });
  const before = (await first.boundingBox())!.y;
  await page.evaluate(() => window.scrollBy({ top: 300, behavior: 'instant' }));
  const after = (await first.boundingBox())!.y;
  expect(before - after).toBeCloseTo(300, 0);
}

test('with reduced motion, Journey is the list', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expectTheList(page);
});

test('where 3D cannot be drawn, Journey is the list', async ({ page }) => {
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
      return type.includes('webgl') ? null : getContext.call(this, type as '2d', ...(rest as []));
    } as typeof getContext;
  });
  await page.goto('/');
  await expectTheList(page);
});

test('where the Case model fails to load, Journey is the list', async ({ page }) => {
  const asked = page.waitForRequest('**/models/case.glb');
  await page.route('**/models/case.glb', (route) => route.abort());
  await page.goto('/');
  await asked;
  await expectTheList(page);
});

test('while the Case model loads, Journey is the list', async ({ page }) => {
  let deliver = () => {};
  const held = new Promise<void>((resolve) => (deliver = resolve));
  const asked = page.waitForRequest('**/models/case.glb');
  await page.route('**/models/case.glb', async (route) => {
    await held;
    await route.continue();
  });
  await page.goto('/');
  await asked;
  await expectTheList(page);
  deliver();
  await upgraded(page);
});

import { expect, test, type Page } from '@playwright/test';

// Most recent first. The literals are the spec's, not read from the content.
const names = ['Fanship', 'Celonis', 'Dixper', 'La Liga Fantasy', 'Bankinter', 'Dreamfit'];

const journeyOf = (page: Page) => page.getByRole('region', { name: 'Journey' });
const activeEntry = (page: Page) => journeyOf(page).locator('article[aria-current="true"]');
/** The 3D scene's canvas, which says where the Active Case is: on the Shelf, held or open. */
const sceneCanvas = (page: Page) => journeyOf(page).locator('canvas[aria-hidden="true"]');
const expectCase = (page: Page, state: 'shelf' | 'held' | 'open') =>
  expect(sceneCanvas(page)).toHaveAttribute('data-case', state);
const detailsCard = (page: Page) => journeyOf(page).locator('[data-card]');
/** Which half of the stage the Details card is in, once it has stopped moving. */
async function expectCardOn(page: Page, side: 'left' | 'right') {
  const { width } = page.viewportSize()!;
  // Drawn in software, the scene can keep the page too busy to answer for seconds at a time.
  await expect
    .poll(
      async () => {
        const box = (await detailsCard(page).boundingBox())!;
        if (box.x + box.width < width / 2) return 'left';
        return box.x > width / 2 ? 'right' : 'across';
      },
      { timeout: 45_000 },
    )
    .toBe(side);
}
/** A click in the middle of the Details card, on its text. */
async function clickCard(page: Page) {
  const box = (await detailsCard(page).boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
}
/**
 * Where the Case that is off the Shelf is drawn, all of it, lid and tray: the edges of the box
 * around it, in pixels of the viewport. Journey fills the screen, so the canvas fills the viewport.
 */
async function caseBox(page: Page) {
  const [left, top, right, bottom] = ((await sceneCanvas(page).getAttribute('data-case-box')) ?? '')
    .split(' ')
    .map(Number);
  return { left, top, right, bottom };
}
/** The Case is whole on screen, above the Details card, and has stopped moving. */
async function expectCaseWholeAboveCard(page: Page) {
  const { width } = page.viewportSize()!;
  const card = (await detailsCard(page).boundingBox())!;
  let last = '';
  await expect
    .poll(
      async () => {
        const box = await caseBox(page);
        const still = JSON.stringify(box) === last;
        last = JSON.stringify(box);
        if (!still) return 'moving';
        if (!(box.left >= 0 && box.right <= width)) return `past the sides: ${last}`;
        if (!(box.top >= 0)) return `past the top: ${last}`;
        return box.bottom <= card.y ? 'whole' : `behind the card at ${card.y}: ${last}`;
      },
      { timeout: 45_000 },
    )
    .toBe('whole');
}
const expectActive = (page: Page, index: number) =>
  expect(activeEntry(page).getByRole('heading')).toHaveText(names[index]);

/** Scrolls the page by this many pixels, down from where it is. */
async function scrollBy(page: Page, pixels: number) {
  await page.evaluate((pixels) => window.scrollBy({ top: pixels, behavior: 'instant' }), pixels);
}

/** How far the page has scrolled into Journey, in pixels. */
const scrolledInto = (page: Page) =>
  page.evaluate(() => -document.querySelector('#journey')!.getBoundingClientRect().top);

type Point = { x: number; y: number };
/** The middle of a box the scene gives, as fractions of the viewport. */
function middleOf(page: Page, said: string): Point {
  const { width, height } = page.viewportSize()!;
  const [left, top, right, bottom] = said.trim().split(' ').map(Number);
  return { x: (left + right) / 2 / width, y: (top + bottom) / 2 / height };
}
/** The middle of a Case on the Shelf, as the scene last drew it. */
async function onShelf(page: Page, index: number): Promise<Point> {
  const boxes = (await sceneCanvas(page).getAttribute('data-shelf-boxes'))!.split(',');
  return middleOf(page, boxes[index]);
}
/** The middle of the Held Case, as the scene last drew it. */
async function onHeld(page: Page): Promise<Point> {
  return middleOf(page, (await sceneCanvas(page).getAttribute('data-case-box'))!);
}
/** On the open Case: its lid on a narrow screen, and on a wide one its tray, clear of the Details card. */
const onOpenCase = (isMobile: boolean) => (isMobile ? { x: 0.25, y: 0.25 } : { x: 0.62, y: 0.5 });
/** Clear paper above the Shelf, away from the Details card and from the Held Case. */
const OUTSIDE = { x: 0.5, y: 0.03 };

/** Which way the Held Case is turned: degrees about the vertical axis, then degrees of tilt. */
const turnOf = async (page: Page) =>
  ((await sceneCanvas(page).getAttribute('data-turn')) ?? '').split(' ').map(Number);

/** Presses at one point of the stage, moves to another and lets go. */
async function drag(page: Page, from: { x: number; y: number }, to: { x: number; y: number }) {
  const { width, height } = page.viewportSize()!;
  await page.mouse.move(width * from.x, height * from.y);
  await page.mouse.down();
  await page.mouse.move(width * to.x, height * to.y, { steps: 8 });
  await page.mouse.up();
}

async function click(page: Page, point: Point) {
  const { width, height } = page.viewportSize()!;
  await page.mouse.click(width * point.x, height * point.y);
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  // The scene's code is fetched late, so allow it time.
  await expect(sceneCanvas(page)).toBeAttached({ timeout: 20_000 });
  await page.evaluate(() => document.querySelector('#journey')!.scrollIntoView({ behavior: 'instant' }));
  await expectActive(page, 0);
  // The scene draws only what it has been seen to show.
  await page.waitForTimeout(500);
});

test('a click on the Active Case picks it up', async ({ page }) => {
  await expectCase(page, 'shelf');
  await click(page, await onShelf(page, 0));
  await expectCase(page, 'held');
  await expectActive(page, 0);
});

test('one click on any Case picks it up: the pointer has made it active on its way', async ({ page, isMobile }) => {
  test.skip(isMobile, 'a finger has no pointer to hover with');
  await click(page, await onShelf(page, 3));
  await expectCase(page, 'held');
  await expectActive(page, 3);
});

test.describe('with a Case held', () => {
  test.beforeEach(async ({ page }) => {
    await click(page, await onShelf(page, 0));
    await expectCase(page, 'held');
    // Until the Case has reached its held pose, in the foreground.
    await page.waitForTimeout(900);
  });

  test('Esc puts it back', async ({ page }) => {
    await page.keyboard.press('Escape');
    await expectCase(page, 'shelf');
    await expectActive(page, 0);
  });

  test('the Details card stays where it is, and a press on it is its own', async ({ page, isMobile }) => {
    if (!isMobile) await expectCardOn(page, 'right');
    await clickCard(page);
    await page.waitForTimeout(300);
    await expectCase(page, 'held');
  });

  test('on a narrow screen it is whole on screen, above the Details card', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'on a wide screen the Details card is beside the Held Case');
    await expectCaseWholeAboveCard(page);
  });

  test('a click on it opens it', async ({ page, isMobile }) => {
    await click(page, await onHeld(page));
    await expectCase(page, 'open');
    await expectActive(page, 0);
  });

  test('left turned, it comes to the front and then opens', async ({ page, isMobile }) => {
    const { width } = page.viewportSize()!;
    await drag(page, { x: 0.3, y: OUTSIDE.y }, { x: 0.3 + 90 / width, y: OUTSIDE.y + 0.05 });
    expect(await turnOf(page)).not.toEqual([0, 0]);
    await click(page, await onHeld(page));
    await expectCase(page, 'open');
    expect(await turnOf(page)).toEqual([0, 0]);
  });

  test('a second click during the opening is kept: it closes when the opening ends', async ({ page, isMobile }) => {
    await click(page, await onHeld(page));
    await click(page, await onHeld(page));
    await expectCase(page, 'open');
    await expectCase(page, 'held');
  });

  test.describe('and open', () => {
    test.beforeEach(async ({ page, isMobile }) => {
      await click(page, await onHeld(page));
      await expectCase(page, 'open');
    });

    test('the Details card is in a column on the left, with its size, and goes back as the Case closes', async ({ page, isMobile }) => {
      test.skip(isMobile, 'on a narrow screen the Details card stays at the bottom');
      await expectCardOn(page, 'left');
      const { width, height } = (await detailsCard(page).boundingBox())!;
      await click(page, onOpenCase(isMobile));
      await expectCardOn(page, 'right');
      const back = (await detailsCard(page).boundingBox())!;
      expect([back.width, back.height]).toEqual([width, height]);
    });

    test('on a narrow screen the Details card stays at the bottom', async ({ page, isMobile }) => {
      test.skip(!isMobile, 'on a wide screen the Details card moves to the left');
      const { width, height } = page.viewportSize()!;
      await page.waitForTimeout(1000);
      const box = (await detailsCard(page).boundingBox())!;
      expect(box.y + box.height).toBeGreaterThan(height * 0.9);
      expect(box.x + box.width / 2).toBeCloseTo(width / 2, 0);
    });

    test('on a narrow screen its lid and its tray are whole on screen, above the Details card', async ({ page, isMobile }) => {
      test.skip(!isMobile, 'on a wide screen the Details card is over the lid');
      await expectCaseWholeAboveCard(page);
    });

    test('a press on the Details card is its own', async ({ page, isMobile }) => {
      if (!isMobile) await expectCardOn(page, 'left');
      await clickCard(page);
      await page.waitForTimeout(300);
      await expectCase(page, 'open');
    });

    test('a click on it closes it and leaves it held', async ({ page, isMobile }) => {
      await click(page, onOpenCase(isMobile));
      await expectCase(page, 'held');
      // It stays held: it is not on its way back to the Shelf.
      await page.waitForTimeout(500);
      await expectCase(page, 'held');
    });

    test('Esc puts it back', async ({ page }) => {
      await page.keyboard.press('Escape');
      await expectCase(page, 'shelf');
      await expectActive(page, 0);
    });

    test('a click outside it puts it back', async ({ page }) => {
      await click(page, OUTSIDE);
      await expectCase(page, 'shelf');
    });

    test('scrolling puts it back, and the page scrolls', async ({ page }) => {
      await scrollBy(page, 100);
      await expectCase(page, 'shelf');
      await expectActive(page, 0);
    });

    test('a drag does not turn it', async ({ page }) => {
      await drag(page, { x: 0.8, y: OUTSIDE.y }, { x: 0.3, y: OUTSIDE.y });
      await page.waitForTimeout(300);
      expect(await turnOf(page)).toEqual([0, 0]);
      await expectCase(page, 'open');
      await expectActive(page, 0);
    });
  });

  test('a click outside it puts it back', async ({ page }) => {
    await click(page, OUTSIDE);
    await expectCase(page, 'shelf');
  });

  test('the pointer over other Cases does not change the Active Case', async ({ page, isMobile }) => {
    test.skip(isMobile, 'a finger has no pointer to hover with');
    const { width, height } = page.viewportSize()!;
    for (const index of [1, 3, 5]) {
      const point = await onShelf(page, index);
      await page.mouse.move(width * point.x, height * point.y, { steps: 4 });
    }
    await page.waitForTimeout(500);
    await expectCase(page, 'held');
    await expectActive(page, 0);
  });

  test('a click on another Case puts it back and leaves the Active Case unchanged', async ({ page }) => {
    // Dreamfit held, at the other end of the Shelf from Fanship, which the Held Case stands clear of.
    await page.keyboard.press('Escape');
    await expectCase(page, 'shelf');
    await click(page, await onShelf(page, names.length - 1));
    await expectCase(page, 'held');
    await expectActive(page, names.length - 1);
    await page.waitForTimeout(900);

    await click(page, await onShelf(page, 0));
    await expectCase(page, 'shelf');
    await page.waitForTimeout(500);
    await expectActive(page, names.length - 1);
  });

  test('a drag turns it and leaves the Active Case unchanged', async ({ page }) => {
    expect(await turnOf(page)).toEqual([0, 0]);
    await drag(page, { x: 0.8, y: OUTSIDE.y }, { x: 0.3, y: OUTSIDE.y });
    const [yaw] = await turnOf(page);
    expect(yaw).toBeLessThan(0);
    await page.waitForTimeout(700);
    await expectCase(page, 'held');
    await expectActive(page, 0);
    expect(Math.abs(await scrolledInto(page))).toBeLessThanOrEqual(1);
    // It stays where it was left.
    expect((await turnOf(page))[0]).toBe(yaw);
  });

  test('it turns all the way round, to show its Back cover', async ({ page }) => {
    for (let i = 0; i < 2; i++) await drag(page, { x: 0.1, y: OUTSIDE.y }, { x: 0.9, y: OUTSIDE.y });
    expect((await turnOf(page))[0]).toBeGreaterThanOrEqual(180);
  });

  test('its tilt is limited', async ({ page }) => {
    await drag(page, { x: 0.5, y: 0.1 }, { x: 0.5, y: 0.9 });
    const [, tilt] = await turnOf(page);
    expect(tilt).toBe(35);
  });

  test('a drag that ends where it began is still a drag, and does not put it back', async ({ page }) => {
    const { width, height } = page.viewportSize()!;
    await page.mouse.move(width * 0.3, height * OUTSIDE.y);
    await page.mouse.down();
    await page.mouse.move(width * 0.7, height * OUTSIDE.y, { steps: 4 });
    await page.mouse.move(width * 0.3, height * OUTSIDE.y, { steps: 4 });
    await page.mouse.up();
    await page.waitForTimeout(300);
    await expectCase(page, 'held');
  });

  test('a press that moves less than the drag distance outside it is a click, and puts it back', async ({ page }) => {
    const { width } = page.viewportSize()!;
    await drag(page, OUTSIDE, { x: OUTSIDE.x + 20 / width, y: OUTSIDE.y });
    await expectCase(page, 'shelf');
  });

  test('scrolling puts it back, and the page scrolls', async ({ page }) => {
    await scrollBy(page, 100);
    await expectCase(page, 'shelf');
    await expectActive(page, 0);
    expect(await scrolledInto(page)).toBeGreaterThan(1);
  });

  test('an arrow key puts it back and moves the Active Case', async ({ page }) => {
    await page.keyboard.press('ArrowRight');
    await expectCase(page, 'shelf');
    await expectActive(page, 1);
  });

  test('crossing the mobile width puts it back', async ({ page, isMobile }) => {
    const { height } = page.viewportSize()!;
    await page.setViewportSize({ width: isMobile ? 1280 : 375, height });
    await expectCase(page, 'shelf');
  });

  test('leaving the section puts it back', async ({ page }) => {
    // Straight to the top of the page, where Journey is off screen.
    await page.evaluate(() => window.scrollTo(0, 0));
    await expectCase(page, 'shelf');
  });
});

test.describe('with a finger', () => {
  test.skip(({ isMobile }) => !isMobile, 'a wide screen is worked with a mouse');

  async function tap(page: Page, point: { x: number; y: number }) {
    const { width, height } = page.viewportSize()!;
    await page.touchscreen.tap(width * point.x, height * point.y);
  }
  /** Puts a finger down at one point of the stage, slides it to another and lifts it. */
  async function swipe(page: Page, from: { x: number; y: number }, to: { x: number; y: number }) {
    const { width, height } = page.viewportSize()!;
    const cdp = await page.context().newCDPSession(page);
    const steps = 8;
    for (let i = 0; i <= steps; i++) {
      const x = width * (from.x + ((to.x - from.x) * i) / steps);
      const y = height * (from.y + ((to.y - from.y) * i) / steps);
      await cdp.send('Input.dispatchTouchEvent', { type: i ? 'touchMove' : 'touchStart', touchPoints: [{ x, y }] });
    }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }

  test('a tap picks it up, opens it and closes it, and a tap outside puts it back', async ({ page }) => {
    await tap(page, await onShelf(page, 0));
    await expectCase(page, 'held');
    await page.waitForTimeout(900);
    await tap(page, await onHeld(page));
    await expectCase(page, 'open');
    await tap(page, onOpenCase(true));
    await expectCase(page, 'held');
    await tap(page, OUTSIDE);
    await expectCase(page, 'shelf');
    await expectActive(page, 0);
  });

  test('a sideways drag turns it', async ({ page }) => {
    await tap(page, await onShelf(page, 0));
    await expectCase(page, 'held');
    await swipe(page, { x: 0.8, y: 0.2 }, { x: 0.3, y: 0.2 });
    expect((await turnOf(page))[0]).toBeLessThan(0);
    await page.waitForTimeout(700);
    await expectCase(page, 'held');
    await expectActive(page, 0);
  });

  test('a vertical swipe scrolls the page and puts it back', async ({ page }) => {
    await tap(page, await onShelf(page, 0));
    await expectCase(page, 'held');
    await swipe(page, { x: 0.5, y: 0.3 }, { x: 0.5, y: 0.05 });
    await expectCase(page, 'shelf');
    expect(await scrolledInto(page)).toBeGreaterThan(1);
  });
});

test.describe('with the keyboard only', () => {
  /** The Details card's button, whatever it says. */
  const cardButton = (page: Page) => journeyOf(page).getByRole('button');

  test.beforeEach(async ({ page }) => {
    // From the top of the page, Tab reaches the button after the links before Journey.
    for (let i = 0; i < 40; i++) {
      if (await cardButton(page).evaluate((button) => button === document.activeElement)) break;
      await page.keyboard.press('Tab');
    }
    await expect(cardButton(page)).toBeFocused();
  });

  test('the button picks the Case up, opens it and puts it back, and keeps focus', async ({ page }) => {
    await expect(cardButton(page)).toHaveAccessibleName('Pick up');
    await page.keyboard.press('Enter');
    await expectCase(page, 'held');
    await expect(cardButton(page)).toHaveAccessibleName('Open');
    await expect(cardButton(page)).toBeFocused();

    await page.keyboard.press('Enter');
    await expectCase(page, 'open');
    await expect(cardButton(page)).toHaveAccessibleName('Put back');
    await expect(cardButton(page)).toBeFocused();

    await page.keyboard.press('Enter');
    await expectCase(page, 'shelf');
    await expect(cardButton(page)).toHaveAccessibleName('Pick up');
    await expect(cardButton(page)).toBeFocused();
    await expectActive(page, 0);
  });

  test('Esc puts back a Case that the button picked up and opened', async ({ page }) => {
    await page.keyboard.press('Enter');
    await page.keyboard.press('Enter');
    await expectCase(page, 'open');
    await page.keyboard.press('Escape');
    await expectCase(page, 'shelf');
    await expect(cardButton(page)).toHaveAccessibleName('Pick up');
  });
});

test('over the Active Case the cursor is a hand, and off the Shelf it is not', async ({ page, isMobile }) => {
  test.skip(isMobile, 'a finger has no cursor');
  const { width, height } = page.viewportSize()!;
  const stage = journeyOf(page).locator('[data-stage]');
  const active = await onShelf(page, 0);

  await page.mouse.move(width * active.x, height * active.y);
  await expect(stage).toHaveCSS('cursor', 'pointer');
  await page.mouse.move(width * OUTSIDE.x, height * OUTSIDE.y);
  await expect(stage).toHaveCSS('cursor', 'auto');
});

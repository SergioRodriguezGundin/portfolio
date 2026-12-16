import { expect, test, type Page } from './opened';

// Most recent first. The literals are the spec's, not read from the content.
const names = ['Fanship', 'Celonis', 'Dixper', 'La Liga Fantasy', 'Bankinter', 'Dreamfit'];

const journeyOf = (page: Page) => page.getByRole('region', { name: 'Journey' });
const activeEntry = (page: Page) => journeyOf(page).locator('article[data-active]');
/** The 3D scene's canvas, which says where the Active Case is: in the Cascade, held or open. */
const sceneCanvas = (page: Page) => journeyOf(page).locator('canvas[aria-hidden="true"]');
const expectCase = (page: Page, state: 'cascade' | 'held' | 'open') =>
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
 * Where the Case that is out of the Cascade is drawn, all of it, lid and tray: the edges of the
 * box around it, in pixels of the viewport. The stage is at the top of the screen, so the canvas fills the viewport.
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

/** Scrolls the page to a point of Journey, in screens from its top: 0 is the first screen, 1 the second, where the Case is held. */
async function scrollToJourney(page: Page, screens = 0) {
  await page.evaluate((screens) => {
    const top = document.querySelector('#journey')!.getBoundingClientRect().top + window.scrollY;
    window.scrollTo(0, top + screens * window.innerHeight);
  }, screens);
}

/** How far the page has scrolled into Journey, in pixels. */
const scrolledInto = (page: Page) =>
  page.evaluate(() => -document.querySelector('#journey')!.getBoundingClientRect().top);

// Points of the stage on the second screen, with the first Case held, as fractions of the
// viewport. Read off the scene's framing on each screen size.
/** On the Held Case. */
const onActive = (isMobile: boolean) => (isMobile ? { x: 0.48, y: 0.2 } : { x: 0.477, y: 0.475 });
/** On the open Case: its lid on a narrow screen, and on a wide one its tray, left of the Details card. */
const onOpenCase = (isMobile: boolean) => (isMobile ? { x: 0.25, y: 0.25 } : { x: 0.45, y: 0.5 });
/**
 * Clear paper near the top of the stage: above the Held Case, left of the Details card, which on
 * a wide screen is the right third, and below the Index's row, which on a narrow one is across the top.
 */
const OUTSIDE = { x: 0.5, y: 0.12 };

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

async function click(page: Page, point: { x: number; y: number }) {
  const { width, height } = page.viewportSize()!;
  await page.mouse.click(width * point.x, height * point.y);
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  // The scene's code is fetched late, so allow it time.
  await expect(sceneCanvas(page)).toBeAttached({ timeout: 20_000 });
  await scrollToJourney(page);
  await expectActive(page, 0);
  // To the second screen, where the Approach has ended and the Case is held.
  await scrollToJourney(page, 1);
  await expectCase(page, 'held');
  // The scene draws only what it has been seen to show.
  await page.waitForTimeout(500);
});

/** The page is on the second screen still: nothing has scrolled it. */
async function expectOnSecondScreen(page: Page) {
  const { height } = page.viewportSize()!;
  expect(Math.abs((await scrolledInto(page)) - height)).toBeLessThanOrEqual(1);
}

test('the Details card is beside it, and a press on the card is its own', async ({ page, isMobile }) => {
  if (!isMobile) await expectCardOn(page, 'right');
  await clickCard(page);
  await page.waitForTimeout(300);
  await expectCase(page, 'held');
});

test('on a narrow screen it is whole on screen, in the upper half, above the Details card', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'on a wide screen the Details card is beside the Held Case');
  await expectCaseWholeAboveCard(page);
  expect((await caseBox(page)).bottom).toBeLessThanOrEqual(page.viewportSize()!.height / 2);
});

test('a click on it opens it', async ({ page, isMobile }) => {
  await click(page, onActive(isMobile));
  await expectCase(page, 'open');
  await expectActive(page, 0);
  await expectOnSecondScreen(page);
});

test('left turned, it comes to the front and then opens', async ({ page, isMobile }) => {
  const { width } = page.viewportSize()!;
  await drag(page, { x: 0.3, y: OUTSIDE.y }, { x: 0.3 + 90 / width, y: OUTSIDE.y + 0.05 });
  expect(await turnOf(page)).not.toEqual([0, 0]);
  await click(page, onActive(isMobile));
  await expectCase(page, 'open');
  expect(await turnOf(page)).toEqual([0, 0]);
});

test('a second click during the opening is kept: it closes when the opening ends', async ({ page, isMobile }) => {
  await click(page, onActive(isMobile));
  await click(page, onActive(isMobile));
  await expectCase(page, 'open');
  await expectCase(page, 'held');
});

test.describe('and open', () => {
  test.beforeEach(async ({ page, isMobile }) => {
    await click(page, onActive(isMobile));
    await expectCase(page, 'open');
  });

  test('the Details card stays on the right, and the Case lies whole to its left', async ({ page, isMobile }) => {
    test.skip(isMobile, 'on a narrow screen the Details card has the lower half');
    await expectCardOn(page, 'right');
    const card = (await detailsCard(page).boundingBox())!;
    let last = '';
    await expect
      .poll(
        async () => {
          const box = await caseBox(page);
          const still = JSON.stringify(box) === last;
          last = JSON.stringify(box);
          if (!still) return 'moving';
          return box.left >= 0 && box.right <= card.x ? 'beside' : `not beside the card at ${card.x}: ${last}`;
        },
        { timeout: 45_000 },
      )
      .toBe('beside');
    await click(page, onOpenCase(isMobile));
    await expectCase(page, 'held');
    expect(await detailsCard(page).boundingBox()).toEqual(card);
  });

  test('on a narrow screen its lid and its tray are whole on screen, above the Details card', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'on a wide screen the Details card is beside the open Case');
    await expectCaseWholeAboveCard(page);
  });

  test('a click on the Details card is a click outside it: it closes it and leaves it held', async ({ page, isMobile }) => {
    if (!isMobile) await expectCardOn(page, 'right');
    await clickCard(page);
    await expectCase(page, 'held');
    await page.waitForTimeout(500);
    await expectCase(page, 'held');
    await expectOnSecondScreen(page);
  });

  test('a click on it closes it and leaves it held', async ({ page, isMobile }) => {
    await click(page, onOpenCase(isMobile));
    await expectCase(page, 'held');
    // It stays held: it is not on its way back to the Cascade.
    await page.waitForTimeout(500);
    await expectCase(page, 'held');
    await expectOnSecondScreen(page);
  });

  test('Esc closes it, leaves it held and leaves the page where it is', async ({ page }) => {
    await page.keyboard.press('Escape');
    await expectCase(page, 'held');
    await page.waitForTimeout(500);
    await expectCase(page, 'held');
    await expectActive(page, 0);
    await expectOnSecondScreen(page);
  });

  test('a click outside it closes it and leaves it held', async ({ page }) => {
    await click(page, OUTSIDE);
    await expectCase(page, 'held');
    await page.waitForTimeout(500);
    await expectCase(page, 'held');
    await expectOnSecondScreen(page);
  });

  test('scrolling on closes it, and the page scrolls on', async ({ page }) => {
    const { height } = page.viewportSize()!;
    await scrollToJourney(page, 1.3);
    // Past the second screen the Case is held still, and leaves with the page.
    await expectCase(page, 'held');
    await expectActive(page, 0);
    expect(await scrolledInto(page)).toBeGreaterThan(height * 1.2);
  });

  test('scrolling back closes it on its way to the Cascade, and the page scrolls', async ({ page }) => {
    const { height } = page.viewportSize()!;
    await scrollToJourney(page, 0.7);
    await expectCase(page, 'cascade');
    await expectActive(page, 0);
    expect(await scrolledInto(page)).toBeLessThan(height * 0.8);
    // Scrolled to the second screen again, it arrives closed.
    await scrollToJourney(page, 1);
    await expectCase(page, 'held');
    await page.waitForTimeout(500);
    await expectCase(page, 'held');
  });

  test('on a narrow screen its Disc carries no Disc stickers', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'on a wide screen the Disc carries its Disc stickers');
    // Long enough for them to have been composed, had they been asked for.
    await page.waitForTimeout(1000);
    await expect(sceneCanvas(page)).not.toHaveAttribute('data-disc-stickers');
  });

  test('its Disc carries its project\x27s Disc stickers, and another Held Case its own', async ({ page, isMobile }) => {
    test.skip(isMobile, 'on a narrow screen the Disc carries no Disc stickers');
    // The canvas says which Case's Disc stickers are on the Disc face, by its place in Journey.
    await expect(sceneCanvas(page)).toHaveAttribute('data-disc-stickers', '0');
    await scrollToJourney(page, 0);
    await expectCase(page, 'cascade');
    await page.keyboard.press('ArrowRight');
    await expectActive(page, 1);
    await scrollToJourney(page, 1);
    await expectCase(page, 'held');
    await expect(sceneCanvas(page)).toHaveAttribute('data-disc-stickers', '1');
  });

  test('a drag does not turn it', async ({ page }) => {
    await drag(page, { x: 0.6, y: OUTSIDE.y }, { x: 0.1, y: OUTSIDE.y });
    await page.waitForTimeout(300);
    expect(await turnOf(page)).toEqual([0, 0]);
    await expectCase(page, 'open');
    await expectActive(page, 0);
  });
});

test('a click outside it leaves it held, where it is', async ({ page }) => {
  await click(page, OUTSIDE);
  await page.waitForTimeout(500);
  await expectCase(page, 'held');
  await expectOnSecondScreen(page);
});

test('a drag turns it and leaves the Active Case unchanged', async ({ page }) => {
  expect(await turnOf(page)).toEqual([0, 0]);
  // Right to left: in the Cascade, the drag that brings the next Case.
  await drag(page, { x: 0.6, y: OUTSIDE.y }, { x: 0.1, y: OUTSIDE.y });
  const [yaw] = await turnOf(page);
  expect(yaw).toBeLessThan(0);
  await page.waitForTimeout(300);
  await expectCase(page, 'held');
  await expectActive(page, 0);
  // It stays where it was left.
  expect((await turnOf(page))[0]).toBe(yaw);
});

test('it turns all the way round, to show its Back cover', async ({ page }) => {
  for (let i = 0; i < 2; i++) await drag(page, { x: 0.1, y: OUTSIDE.y }, { x: 0.9, y: OUTSIDE.y });
  expect((await turnOf(page))[0]).toBeGreaterThanOrEqual(180);
});

test('its tilt is limited', async ({ page }) => {
  await drag(page, { x: 0.5, y: OUTSIDE.y }, { x: 0.5, y: 0.9 });
  const [, tilt] = await turnOf(page);
  expect(tilt).toBe(35);
});

test('a drag that ends where it began is still a drag, and does not open it', async ({ page, isMobile }) => {
  const { width, height } = page.viewportSize()!;
  const on = onActive(isMobile);
  await page.mouse.move(width * on.x, height * on.y);
  await page.mouse.down();
  await page.mouse.move(width * (on.x + 0.3), height * on.y, { steps: 4 });
  await page.mouse.move(width * on.x, height * on.y, { steps: 4 });
  await page.mouse.up();
  await page.waitForTimeout(300);
  await expectCase(page, 'held');
});

test('a press on it that moves less than the drag distance is a click, and opens it', async ({ page, isMobile }) => {
  const { width } = page.viewportSize()!;
  const on = onActive(isMobile);
  await drag(page, on, { x: on.x + 20 / width, y: on.y });
  await expectCase(page, 'open');
});

test('scrolling back returns it to the Cascade, and scrolling on again holds it', async ({ page }) => {
  await scrollToJourney(page, 0.3);
  await expectCase(page, 'cascade');
  await expectActive(page, 0);
  await scrollToJourney(page, 1);
  await expectCase(page, 'held');
});

test('turned, it faces the front again the next time it arrives', async ({ page }) => {
  await drag(page, { x: 0.6, y: OUTSIDE.y }, { x: 0.3, y: OUTSIDE.y });
  expect((await turnOf(page))[0]).not.toBe(0);
  await scrollToJourney(page, 0);
  await expectCase(page, 'cascade');
  await scrollToJourney(page, 1);
  await expectCase(page, 'held');
  expect(await turnOf(page)).toEqual([0, 0]);
});

test('a Case opens with the pointer moving over the scene, and nothing raises an error', async ({ page, isMobile }) => {
  test.skip(isMobile, 'the Sheen follows a mouse only');
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(String(error)));
  const { width, height } = page.viewportSize()!;
  await click(page, onActive(isMobile));
  // Across the scene during the opening, and up and down it once the Case is open.
  await page.mouse.move(width * 0.1, height * 0.3, { steps: 8 });
  await page.mouse.move(width * 0.6, height * 0.7, { steps: 8 });
  await expectCase(page, 'open');
  await page.mouse.move(width * 0.2, height * 0.1, { steps: 8 });
  await page.mouse.move(width * 0.5, height * 0.9, { steps: 8 });
  await page.waitForTimeout(500);
  await expectCase(page, 'open');
  expect(errors).toEqual([]);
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

  test('a tap opens it and closes it, and a tap outside the open Case closes it', async ({ page }) => {
    await tap(page, onActive(true));
    await expectCase(page, 'open');
    await tap(page, onOpenCase(true));
    await expectCase(page, 'held');
    await tap(page, onActive(true));
    await expectCase(page, 'open');
    await tap(page, OUTSIDE);
    await expectCase(page, 'held');
    await expectActive(page, 0);
  });

  test('a sideways drag turns it', async ({ page }) => {
    await swipe(page, { x: 0.8, y: 0.2 }, { x: 0.3, y: 0.2 });
    expect((await turnOf(page))[0]).toBeLessThan(0);
    await page.waitForTimeout(700);
    await expectCase(page, 'held');
    await expectActive(page, 0);
  });

  test('a vertical swipe scrolls the page', async ({ page }) => {
    const { height } = page.viewportSize()!;
    await swipe(page, { x: 0.5, y: 0.3 }, { x: 0.5, y: 0.05 });
    expect(await scrolledInto(page)).toBeGreaterThan(height + 1);
  });
});

test.describe('with the keyboard only', () => {
  /** The Details card's button, whatever it says. */
  const cardButton = (page: Page) => journeyOf(page).locator('[data-action]');

  test.beforeEach(async ({ page }) => {
    await cardButton(page).focus();
    await expect(cardButton(page)).toBeFocused();
    await expectOnSecondScreen(page);
  });

  test('the button opens the Case and closes it, says only "Open" and "Close", and keeps focus', async ({ page }) => {
    await expect(cardButton(page)).toHaveAccessibleName('Open');
    await page.keyboard.press('Enter');
    // It says what the next press does from the start of the opening.
    await expect(cardButton(page)).toHaveAccessibleName('Close');
    await expectCase(page, 'open');
    await expect(cardButton(page)).toHaveAccessibleName('Close');
    await expect(cardButton(page)).toBeFocused();

    await page.keyboard.press('Enter');
    await expect(cardButton(page)).toHaveAccessibleName('Open');
    await expectCase(page, 'held');
    await expect(cardButton(page)).toBeFocused();
    await expectActive(page, 0);
    await expectOnSecondScreen(page);
  });

  test('Esc closes a Case that the button opened', async ({ page }) => {
    await page.keyboard.press('Enter');
    await expectCase(page, 'open');
    await page.keyboard.press('Escape');
    await expectCase(page, 'held');
    await expect(cardButton(page)).toHaveAccessibleName('Open');
    await expectOnSecondScreen(page);
  });
});

test('over the Held Case the cursor is a hand, and nowhere else on the stage', async ({ page, isMobile }) => {
  test.skip(isMobile, 'a finger has no cursor');
  const { width, height } = page.viewportSize()!;
  const stage = journeyOf(page).locator('[data-stage]');
  const active = onActive(isMobile);

  await page.mouse.move(width * active.x, height * active.y);
  await expect(stage).toHaveCSS('cursor', 'pointer');
  await page.mouse.move(width * OUTSIDE.x, height * OUTSIDE.y);
  await expect(stage).toHaveCSS('cursor', 'auto');
});

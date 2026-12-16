import { expect, test, type Page } from './opened';

// The second screen of Journey: the Index stays where it was, and choosing another project while
// a Case is held relieves the Held Case with that project's. No test here fixes how the relieved
// Case leaves or the new one arrives: that is tuned by eye.

// Most recent first. The literals are the spec's, not read from the content.
const names = ['Fanship', 'Celonis', 'Dixper', 'La Liga Fantasy', 'Bankinter', 'Dreamfit'];

const journeyOf = (page: Page) => page.getByRole('region', { name: 'Journey' });
const indexOf = (page: Page) => journeyOf(page).getByRole('navigation', { name: 'Index' });
const entry = (page: Page, i: number) => indexOf(page).getByRole('button').nth(i);
const detailsCard = (page: Page) => journeyOf(page).locator('[data-card]');
const activeEntry = (page: Page) => detailsCard(page).locator('article[data-active]');
const button = (page: Page) => detailsCard(page).getByRole('button');
/** The 3D scene's canvas, which says where the Active Case is: in the Cascade, held or open. */
const sceneCanvas = (page: Page) => journeyOf(page).locator('canvas[aria-hidden="true"]');
const expectCase = (page: Page, state: 'cascade' | 'held' | 'open') =>
  expect(sceneCanvas(page)).toHaveAttribute('data-case', state, { timeout: 30_000 });

/** The Details card shows this project, and the Index marks its entry and no other. */
async function expectActive(page: Page, i: number) {
  await expect(activeEntry(page).getByRole('heading')).toHaveText(names[i]);
  await expect(activeEntry(page).getByRole('heading')).toBeVisible();
  await expect(indexOf(page).locator('button[aria-current="true"]')).toHaveCount(1);
  await expect(entry(page, i)).toHaveAttribute('aria-current', 'true');
}

/** Scrolls the page to a point of Journey, in screens from its top: 0 is the first screen, 1 the second, where the Case is held. */
async function scrollToJourney(page: Page, screens = 0) {
  await page.evaluate((screens) => {
    const top = document.querySelector('#journey')!.getBoundingClientRect().top + window.scrollY;
    window.scrollTo(0, top + screens * window.innerHeight);
  }, screens);
}

/** The page is on the second screen still: nothing has scrolled it. */
async function expectOnSecondScreen(page: Page) {
  const { height } = page.viewportSize()!;
  const scrolled = await page.evaluate(() => -document.querySelector('#journey')!.getBoundingClientRect().top);
  expect(Math.abs(scrolled - height)).toBeLessThanOrEqual(1);
}

/** Where the Case that is out of the Cascade is drawn, lid and tray, once it has stopped moving: its edges in pixels of the viewport. */
async function restingCaseBox(page: Page) {
  let last = '';
  let box = '';
  await expect
    .poll(
      async () => {
        box = (await sceneCanvas(page).getAttribute('data-case-box')) ?? '';
        const still = box !== '' && box === last;
        last = box;
        return still;
      },
      { timeout: 45_000, intervals: [400] },
    )
    .toBe(true);
  const [left, top, right, bottom] = box.split(' ').map(Number);
  return { left, top, right, bottom };
}

/** On the Held Case, with any project's Case held, as fractions of the viewport. */
const onHeld = (isMobile: boolean) => (isMobile ? { x: 0.48, y: 0.2 } : { x: 0.477, y: 0.475 });

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  // The scene's code is fetched late, so allow it time.
  await expect(sceneCanvas(page)).toBeAttached({ timeout: 20_000 });
  await scrollToJourney(page);
  await expect(activeEntry(page).getByRole('heading')).toHaveText(names[0]);
  await scrollToJourney(page, 1);
  await expectCase(page, 'held');
  await expectActive(page, 0);
  // The scene draws only what it has been seen to show.
  await page.waitForTimeout(500);
});

test('the left and right arrow keys relieve the Held Case, and do nothing at the first and last project', async ({ page }) => {
  // At the first project there is none before it.
  await page.keyboard.press('ArrowLeft');
  await page.waitForTimeout(300);
  await expectActive(page, 0);

  await page.keyboard.press('ArrowRight');
  await expectActive(page, 1);
  await expectCase(page, 'held');
  await page.keyboard.press('ArrowLeft');
  await expectActive(page, 0);

  for (let i = 1; i < names.length; i++) {
    await page.keyboard.press('ArrowRight');
    await expectActive(page, i);
  }
  // At the last there is none after it.
  await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(300);
  await expectActive(page, names.length - 1);
  await expectCase(page, 'held');
  await expectOnSecondScreen(page);
});

test('once Journey has left the screen the arrow keys relieve nothing', async ({ page }) => {
  // On to About: the Case is held still, and has gone up with the page.
  await scrollToJourney(page, 2);
  await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(300);
  await scrollToJourney(page, 1);
  await expectCase(page, 'held');
  await expectActive(page, 0);
});

test('with the Case open, a click on the Active Case\x27s entry of the Index closes it and relieves nothing', async ({ page, isMobile }) => {
  const { width, height } = page.viewportSize()!;
  const point = onHeld(isMobile);
  await page.mouse.click(width * point.x, height * point.y);
  await expectCase(page, 'open');

  await entry(page, 0).click();
  await expectCase(page, 'held');
  await expectActive(page, 0);
  await expectOnSecondScreen(page);
});

test('a relief with the Case open leaves the new Case closed, and the button reads "Open"', async ({ page, isMobile }) => {
  const { width, height } = page.viewportSize()!;
  const point = onHeld(isMobile);
  await page.mouse.click(width * point.x, height * point.y);
  await expectCase(page, 'open');
  await expect(button(page)).toHaveText('Close');

  await page.keyboard.press('ArrowRight');
  await expectActive(page, 1);
  await expect(button(page)).toHaveText('Open');
  await expectCase(page, 'held');
  // It stays closed.
  await page.waitForTimeout(1000);
  await expectCase(page, 'held');
  await expect(button(page)).toHaveText('Open');
  await expectOnSecondScreen(page);
});

test('after a relief, scrolling back to the first screen shows the new project as the Active Case', async ({ page }) => {
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await expectActive(page, 2);
  await scrollToJourney(page, 0);
  await expectCase(page, 'cascade');
  await expect(activeEntry(page).getByRole('heading')).toHaveText(names[2]);
  await expect(journeyOf(page).locator('[data-backdrop-name]')).toHaveText(names[2]);
  // And the Approach brings that Case out again.
  await scrollToJourney(page, 1);
  await expectCase(page, 'held');
  await expectActive(page, 2);
});

test('the relieving Case comes to rest where the relieved one was held', async ({ page }) => {
  const before = await restingCaseBox(page);
  await page.keyboard.press('ArrowRight');
  const after = await restingCaseBox(page);
  for (const edge of ['left', 'top', 'right', 'bottom'] as const) {
    expect(Math.abs(after[edge] - before[edge])).toBeLessThanOrEqual(2);
  }
});

test('a drag on the Held Case turns it and does not relieve it', async ({ page, isMobile }) => {
  const { width, height } = page.viewportSize()!;
  const point = onHeld(isMobile);
  // Right to left: on the first screen, the drag that brings the next Case.
  await page.mouse.move(width * (point.x + 0.1), height * point.y);
  await page.mouse.down();
  await page.mouse.move(width * (point.x - 0.2), height * point.y, { steps: 8 });
  await page.mouse.up();
  await page.waitForTimeout(400);
  await expectActive(page, 0);
  await expectCase(page, 'held');
  const [yaw] = ((await sceneCanvas(page).getAttribute('data-turn')) ?? '').split(' ').map(Number);
  expect(yaw).toBeLessThan(0);
});

test('the Index is in the same place on the first screen, halfway through the Approach and on the second screen', async ({ page }) => {
  const boxes = [];
  for (const screens of [0, 0.5, 1]) {
    await scrollToJourney(page, screens);
    await expectCase(page, screens === 1 ? 'held' : 'cascade');
    boxes.push(await indexOf(page).boundingBox());
    await expect(indexOf(page)).toBeInViewport({ ratio: 1 });
  }
  expect(boxes[1]).toEqual(boxes[0]);
  expect(boxes[2]).toEqual(boxes[0]);
});

test('a click on another entry changes the Details card to that project, and the page does not scroll', async ({ page }) => {
  await entry(page, 3).click();
  await expectActive(page, 3);
  await expectCase(page, 'held');
  await expect(button(page)).toHaveText('Open');
  await expectOnSecondScreen(page);
  // And back to an earlier one.
  await entry(page, 1).click();
  await expectActive(page, 1);
  await expectOnSecondScreen(page);
});

test.describe('on a wide screen', () => {
  test.skip(({ isMobile }) => isMobile, 'on a narrow screen the Index is a row at the top');

  test('hovering another entry shows its period and Role line, and relieves nothing', async ({ page }) => {
    const period = entry(page, 4).getByText('2016 - 2018', { exact: true });
    await expect(period).toBeHidden();
    await entry(page, 4).hover();
    await expect(period).toBeVisible();
    await expect(entry(page, 4).getByText("Frontend Developer at Sopra Steria, on the bank's web products.", { exact: true })).toBeVisible();
    await expectActive(page, 0);
    await expectCase(page, 'held');
  });

  test('the Held Case stands between the Index and the Details card, over neither', async ({ page }) => {
    const index = (await indexOf(page).boundingBox())!;
    const card = (await detailsCard(page).boundingBox())!;
    const box = await restingCaseBox(page);
    expect(box.left).toBeGreaterThanOrEqual(index.x + index.width);
    expect(box.right).toBeLessThanOrEqual(card.x);
  });

  test('the open Case lies between the Index and the Details card, over neither', async ({ page }) => {
    const { width, height } = page.viewportSize()!;
    await page.mouse.click(width * onHeld(false).x, height * onHeld(false).y);
    await expectCase(page, 'open');
    const index = (await indexOf(page).boundingBox())!;
    const card = (await detailsCard(page).boundingBox())!;
    const box = await restingCaseBox(page);
    expect(box.left).toBeGreaterThanOrEqual(index.x + index.width);
    expect(box.right).toBeLessThanOrEqual(card.x);
  });
});

test.describe('on a narrow screen', () => {
  test.skip(({ isMobile }) => !isMobile, 'on a wide screen the Index is a column at the left');

  test('a tap on an entry further along the row relieves the Held Case', async ({ page }) => {
    await entry(page, 2).tap();
    await expectActive(page, 2);
    await entry(page, 4).tap();
    await expectActive(page, 4);
    await expectCase(page, 'held');
    await expect(entry(page, 4)).toBeInViewport({ ratio: 1 });
    await expectOnSecondScreen(page);
  });

  test('the row is over neither the Held Case nor the Details card', async ({ page }) => {
    const index = (await indexOf(page).boundingBox())!;
    const card = (await detailsCard(page).boundingBox())!;
    const box = await restingCaseBox(page);
    expect(index.y).toBeLessThan(page.viewportSize()!.height * 0.1);
    expect(box.top).toBeGreaterThanOrEqual(index.y + index.height);
    expect(card.y).toBeGreaterThanOrEqual(index.y + index.height);
  });
});

import { expect, test, type Page } from './opened';

const journeyOf = (page: Page) => page.getByRole('region', { name: 'Journey' });
const activeEntry = (page: Page) => journeyOf(page).locator('article[aria-current="true"]');
const sceneCanvas = (page: Page) => journeyOf(page).locator('canvas[aria-hidden="true"]');
const detailsCard = (page: Page) => journeyOf(page).locator('[data-card]');
/** The strip's own button, which unfolds the Details card and folds it. */
const foldButton = (page: Page) => journeyOf(page).getByRole('button', { name: 'Project details' });
/** The button that takes the Case through its states, whatever it says. */
const caseButton = (page: Page) => journeyOf(page).locator('[data-action]');
/** What the first project's Details card says under its name: the spec's words, not read from the content. */
const description = (page: Page) => activeEntry(page).getByText(/^Fanship was conceived/);
const keyIdeas = (page: Page) => activeEntry(page).getByRole('list', { name: 'Key ideas' });

const expectCase = (page: Page, state: 'cascade' | 'held' | 'open') =>
  expect(sceneCanvas(page)).toHaveAttribute('data-case', state);
const expectActive = (page: Page, name: string) =>
  expect(activeEntry(page).getByRole('heading')).toHaveText(name);

async function expectFolded(page: Page) {
  await expect(foldButton(page)).toHaveAttribute('aria-expanded', 'false');
  await expect(description(page)).toBeHidden();
  await expect(keyIdeas(page)).toBeHidden();
}
async function expectUnfolded(page: Page) {
  await expect(foldButton(page)).toHaveAttribute('aria-expanded', 'true');
  await expect(description(page)).toBeVisible();
  await expect(keyIdeas(page)).toBeVisible();
}

/** A tap on the strip, at its left end, clear of the Case's button. */
async function tapStrip(page: Page) {
  const box = (await detailsCard(page).boundingBox())!;
  await page.mouse.click(box.x + 24, box.y + 24);
}
async function unfold(page: Page) {
  await tapStrip(page);
  await expectUnfolded(page);
  // It grows upwards as it unfolds: a tap aimed at its button before it has stopped lands where
  // the button no longer is.
  let top = NaN;
  await expect(async () => {
    const was = top;
    top = (await detailsCard(page).boundingBox())!.y;
    expect(top).toBe(was);
  }).toPass({ intervals: [200] });
}

/** Scrolls the page to a point of Journey, in screens from its top: 0 puts its top at the top of the screen. */
async function scrollToJourney(page: Page, screens = 0) {
  await page.evaluate((screens) => {
    const top = document.querySelector('#journey')!.getBoundingClientRect().top + window.scrollY;
    window.scrollTo(0, top + screens * window.innerHeight);
  }, screens);
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  // The scene's code is fetched late, so allow it time.
  await expect(sceneCanvas(page)).toBeAttached({ timeout: 20_000 });
  await scrollToJourney(page);
  await expectActive(page, 'Fanship');
  // The scene draws only what it has been seen to show.
  await page.waitForTimeout(500);
});

test.describe('on a narrow screen', () => {
  test.skip(({ isMobile }) => !isMobile, 'on a wide screen the Details card does not fold');

  test('it arrives folded: a strip at the bottom with the counter, the name and the Case\x27s button', async ({ page }) => {
    await expectFolded(page);
    await expect(journeyOf(page).getByText('01 / 06')).toBeVisible();
    await expect(activeEntry(page).getByRole('heading')).toBeVisible();
    await expect(caseButton(page)).toBeVisible();
    await expect(caseButton(page)).toHaveAccessibleName('Pick up');
    // A strip: the Cascade has most of the screen.
    const { height } = page.viewportSize()!;
    const box = (await detailsCard(page).boundingBox())!;
    expect(box.height).toBeLessThan(height * 0.2);
    expect(box.y + box.height).toBeGreaterThan(height * 0.85);
  });

  test('a tap on the strip unfolds it, and another folds it', async ({ page }) => {
    await unfold(page);
    await expectCase(page, 'cascade');
    await tapStrip(page);
    await expectFolded(page);
  });

  test('unfolded, a tap outside it only folds it', async ({ page }) => {
    await unfold(page);
    // On the Active Case, where a tap would pick it up.
    const { width, height } = page.viewportSize()!;
    await page.mouse.click(width * 0.48, height * 0.2);
    await expectFolded(page);
    await page.waitForTimeout(700);
    await expectCase(page, 'cascade');
    await expectActive(page, 'Fanship');
  });

  test('unfolded, scrolling the page folds it', async ({ page }) => {
    await unfold(page);
    await page.evaluate(() => window.scrollBy(0, 40));
    await expectFolded(page);
    await expectActive(page, 'Fanship');
  });

  test('unfolded, picking the Case up folds it', async ({ page }) => {
    await unfold(page);
    await caseButton(page).click();
    await expectCase(page, 'held');
    await expectFolded(page);
  });

  test('unfolded, Esc folds it', async ({ page }) => {
    await unfold(page);
    await page.keyboard.press('Escape');
    await expectFolded(page);
  });

  test('it can be unfolded with a Case held, and opening the Case folds it', async ({ page }) => {
    await caseButton(page).click();
    await expectCase(page, 'held');
    await unfold(page);
    await expectCase(page, 'held');
    await caseButton(page).click();
    await expectCase(page, 'open');
    await expectFolded(page);
  });
});

test('on a wide screen it is whole, and has no strip to tap', async ({ page, isMobile }) => {
  test.skip(isMobile, 'on a narrow screen the Details card folds');
  await expect(description(page)).toBeVisible();
  await expect(keyIdeas(page)).toBeVisible();
  await expect(foldButton(page)).toHaveCount(0);
});

import { expect, test, type Page } from './opened';

const journeyOf = (page: Page) => page.getByRole('region', { name: 'Journey' });
const activeEntry = (page: Page) => journeyOf(page).locator('article[data-active]');
const sceneCanvas = (page: Page) => journeyOf(page).locator('canvas[aria-hidden="true"]');
const detailsCard = (page: Page) => journeyOf(page).locator('[data-card]');
/** The button that opens the Held Case and closes it, whatever it says. */
const caseButton = (page: Page) => journeyOf(page).locator('[data-action]');
/** What the first project's Details card says under its name: the spec's words, not read from the content. */
const description = (page: Page) => activeEntry(page).getByText(/^Fanship was conceived/);
const keyIdeas = (page: Page) => activeEntry(page).getByRole('list', { name: 'Key ideas' });

const expectCase = (page: Page, state: 'cascade' | 'held' | 'open') =>
  expect(sceneCanvas(page)).toHaveAttribute('data-case', state);
const expectActive = (page: Page, name: string) =>
  expect(activeEntry(page).getByRole('heading')).toHaveText(name);

/** The card is not shown: it is clear, and a press where it would be is not a press on it. */
async function expectNotShown(page: Page) {
  await expect(detailsCard(page)).toHaveCSS('opacity', '0');
  await expect(detailsCard(page)).toHaveCSS('pointer-events', 'none');
  await expect(caseButton(page)).toBeHidden();
}
async function expectShown(page: Page) {
  await expect(detailsCard(page)).toHaveCSS('opacity', '1');
  await expect(caseButton(page)).toBeVisible();
}

/** Scrolls the page to a point of Journey, in screens from its top: 0 is the first screen, 1 the second. */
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

test('on the first screen it is not shown', async ({ page }) => {
  await expectCase(page, 'cascade');
  await expectNotShown(page);
});

test('part of the way through the Approach it is not shown yet', async ({ page }) => {
  await scrollToJourney(page, 0.6);
  await page.waitForTimeout(500);
  await expectNotShown(page);
});

test('on the second screen it shows the Active Case\x27s project, and scrolling back hides it again', async ({ page }) => {
  await page.keyboard.press('ArrowRight');
  await expectActive(page, 'Celonis');

  await scrollToJourney(page, 1);
  await expectCase(page, 'held');
  await expectShown(page);
  await expectActive(page, 'Celonis');
  await expect(activeEntry(page).getByRole('heading')).toBeInViewport();
  await expect(caseButton(page)).toHaveAccessibleName('Open');

  await scrollToJourney(page, 0);
  await expectCase(page, 'cascade');
  await expectNotShown(page);
  await expectActive(page, 'Celonis');
});

test('it wipes in, in order, each time the Case arrives', async ({ page, isMobile }) => {
  // Which of the Details card's parts start a wipe, in the order they start. Heard from the page
  // itself, so a slow frame cannot make a short wipe slip by unseen.
  await page.evaluate(() => {
    const log: string[] = [];
    (window as unknown as { wipes: string[] }).wipes = log;
    const parts = {
      title: 'article[data-active] h2',
      meta: 'article[data-active] dl',
      description: 'article[data-active] p[data-wipe]',
      ideas: 'article[data-active] [aria-label="Key ideas"]',
      stack: 'article[data-active] [aria-label="Stack"]',
      button: '[data-action]',
    };
    document.addEventListener('animationstart', (event) => {
      if (event.animationName !== 'sp-wipe-in' || !(event.target instanceof Element)) return;
      for (const [name, selector] of Object.entries(parts)) {
        if (document.querySelector(`#journey [data-card] ${selector}`) === event.target) log.push(name);
      }
    });
  });
  const wipes = () => page.evaluate(() => (window as unknown as { wipes: string[] }).wipes.splice(0));
  // On a narrow screen the stack is not shown, and does not wipe in.
  const order = ['title', 'meta', 'description', 'ideas', ...(isMobile ? [] : ['stack']), 'button'];

  await scrollToJourney(page, 0.6);
  await page.waitForTimeout(1_000);
  expect(await wipes()).toEqual([]);

  for (let arrival = 0; arrival < 2; arrival++) {
    // Staggered, on its own clock: each part starts after the one before it, with the page still.
    await scrollToJourney(page, 1);
    const seen: string[] = [];
    await expect
      .poll(
        async () => {
          seen.push(...(await wipes()));
          return seen;
        },
        { timeout: 20_000 },
      )
      .toEqual(order);
    await scrollToJourney(page, 0.6);
    await expectNotShown(page);
  }
});

test.describe('on a narrow screen', () => {
  test.skip(({ isMobile }) => !isMobile, 'on a wide screen the Details card is at the right');

  test.beforeEach(async ({ page }) => {
    await scrollToJourney(page, 1);
    await expectCase(page, 'held');
    await expectShown(page);
  });

  test('it has the lower half of the screen', async ({ page }) => {
    const { width, height } = page.viewportSize()!;
    const box = (await detailsCard(page).boundingBox())!;
    expect(box.y).toBeGreaterThanOrEqual(height / 2);
    expect(box.y + box.height).toBeLessThanOrEqual(height);
    expect(box.x + box.width / 2).toBeCloseTo(width / 2, 0);
  });

  test('it shows the name, employer, role, period, description, key ideas and the button', async ({ page }) => {
    await expect(activeEntry(page).getByRole('heading')).toBeInViewport();
    await expect(activeEntry(page).getByRole('definition')).toHaveText(['Dixper', 'Lead Software Engineer', '2025 - Present']);
    for (const part of [activeEntry(page).getByRole('definition').first(), description(page), keyIdeas(page), caseButton(page)]) {
      await expect(part).toBeVisible();
      const box = (await part.boundingBox())!;
      expect(box.width).toBeGreaterThan(40);
    }
    await expect(keyIdeas(page).getByRole('listitem')).toHaveText(['Real-time game events', 'Custom game UI', 'Lead Engineer']);
    // Fanship has the most to say: its card scrolls, and the button stays in sight.
    await expect(caseButton(page)).toBeInViewport({ ratio: 1 });
    const card = (await detailsCard(page).boundingBox())!;
    const button = (await caseButton(page).boundingBox())!;
    expect(button.y + button.height).toBeLessThanOrEqual(card.y + card.height);
  });

  test('scrolling a long project\x27s card past its end does not scroll the page, which would close an open Case', async ({ page }) => {
    const before = await page.evaluate(() => window.scrollY);
    const card = (await detailsCard(page).boundingBox())!;
    await page.mouse.move(card.x + card.width / 2, card.y + card.height / 2);
    // The first turn of the wheel takes the card to its end; the ones after find it there.
    for (let i = 0; i < 4; i++) {
      await page.mouse.wheel(0, 600);
      await page.waitForTimeout(400);
    }
    expect(await detailsCard(page).evaluate((card) => card.scrollTop)).toBeGreaterThan(0);
    expect(await page.evaluate(() => window.scrollY)).toBe(before);
  });

  test('a short project\x27s card does not scroll', async ({ page }) => {
    await scrollToJourney(page, 0);
    await expectCase(page, 'cascade');
    for (let i = 0; i < 2; i++) await page.keyboard.press('ArrowRight');
    await expectActive(page, 'Dixper');
    await scrollToJourney(page, 1);
    await expectShown(page);
    const overflow = await detailsCard(page).evaluate((card) => card.scrollHeight - card.clientHeight);
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test('it has no strip to tap: its only button is the Case\x27s', async ({ page }) => {
    await expect(journeyOf(page).getByRole('button', { name: 'Project details' })).toHaveCount(0);
    await expect(detailsCard(page).getByRole('button')).toHaveCount(1);
  });

  test('it shows no stack or milestones, and keeps them in the accessibility tree', async ({ page }) => {
    for (const name of ['Stack', 'Milestones']) {
      const list = activeEntry(page).getByRole('list', { name });
      await expect(list).toHaveCount(1);
      await expect(list.getByRole('listitem').first()).toBeAttached();
      const box = (await list.boundingBox())!;
      expect(box.width).toBeLessThanOrEqual(1);
      expect(box.height).toBeLessThanOrEqual(1);
    }
  });
});

test('on a wide screen it is at the right, whole, with its stack and milestones', async ({ page, isMobile }) => {
  test.skip(isMobile, 'on a narrow screen the Details card has the lower half');
  await scrollToJourney(page, 1);
  await expectCase(page, 'held');
  await expectShown(page);
  const { width } = page.viewportSize()!;
  expect((await detailsCard(page).boundingBox())!.x).toBeGreaterThan(width / 2);
  for (const part of [description(page), keyIdeas(page), activeEntry(page).getByRole('list', { name: 'Stack' }), activeEntry(page).getByRole('list', { name: 'Milestones' })]) {
    await expect(part).toBeInViewport();
    expect((await part.boundingBox())!.width).toBeGreaterThan(40);
  }
});

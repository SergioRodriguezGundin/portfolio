import { expect, test, type Page } from '@playwright/test';

const screen = (page: Page) => page.locator('[data-loading-screen]');
const percentage = (page: Page) => page.locator('[data-loading-percentage]');
const portrait = (page: Page) => page.locator('[data-portrait]');

/** The Loading screen has left. Journey's scenes are drawn in software here, so allow them time. */
const left = (page: Page) => expect(screen(page)).toBeHidden({ timeout: 20_000 });

/**
 * Keeps the Loading screen up until its limit, by never answering for the Case model: time enough
 * to look behind it, however slowly this machine draws.
 */
const neverAnswerForTheCaseModel = (page: Page) => page.route('**/models/case.glb', () => {});

/** How far the Portrait's bottom edge is from the bottom of the screen, in pixels. */
const portraitRest = (page: Page) =>
  portrait(page).evaluate((el) => Math.round(el.getBoundingClientRect().bottom - window.innerHeight));

test('the page opens behind the Loading screen, which shows a percentage and then leaves', async ({ page }) => {
  await page.goto('/');
  await expect(screen(page)).toBeVisible();
  await expect(percentage(page)).toHaveText(/^\d{1,3}%$/);
  await expect(page.getByRole('status')).toHaveText('Loading');

  await left(page);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

test('behind the Loading screen the page is out of reach and does not scroll', async ({ page, isMobile }) => {
  await neverAnswerForTheCaseModel(page);
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(screen(page)).toBeVisible();
  await expect(page.locator('main')).toHaveAttribute('inert', '');
  await expect(page.locator('[data-connect-ring]')).toHaveAttribute('inert', '');

  if (!isMobile) {
    await page.mouse.move(400, 400);
    await page.mouse.wheel(0, 600);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  }
  await page.keyboard.press('End');
  expect(await page.evaluate(() => window.scrollY)).toBe(0);

  await left(page);
  await expect(page.locator('main')).not.toHaveAttribute('inert');
  await expect(page.locator('[data-connect-ring]')).not.toHaveAttribute('inert');
  await page.keyboard.press('End');
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
});

test('Intro makes its entrance only once the Loading screen has left', async ({ page }) => {
  await neverAnswerForTheCaseModel(page);
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(screen(page)).toBeVisible();
  // The Portrait waits below the bottom edge of the screen, and the Role sticker unwiped.
  expect(await portraitRest(page)).toBeGreaterThan(100);
  expect(await page.locator('[data-role-sticker]').evaluate((el) => getComputedStyle(el).clipPath)).toMatch(
    /^inset\(0(px)? 100%/,
  );

  await left(page);
  await expect.poll(() => portraitRest(page)).toBe(0);
  await expect
    .poll(() => page.locator('[data-role-sticker]').evaluate((el) => getComputedStyle(el).clipPath))
    .toBe('none');
});

/** How much of the Connect ring is wiped away, as the page draws it. */
const ringWipe = (page: Page) =>
  page.locator('[data-connect-ring]').evaluate((el) => getComputedStyle(el).clipPath);

test('the Connect ring wipes in only once the Loading screen has left', async ({ page }) => {
  await neverAnswerForTheCaseModel(page);
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(screen(page)).toBeVisible();
  // Wiped away whole, from the right.
  expect(await ringWipe(page)).toMatch(/^inset\(0(px)? 100%/);

  await left(page);
  await expect.poll(() => ringWipe(page)).toBe('none');
});

test('with reduced motion the Connect ring is there with no wipe', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await neverAnswerForTheCaseModel(page);
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(screen(page)).toBeVisible();
  expect(await ringWipe(page)).toBe('none');
});

test('a page opened further down is uncovered where it is', async ({ page }) => {
  await page.goto('/#journey');
  await left(page);
  const top = await page.evaluate(() => document.querySelector('#journey')!.getBoundingClientRect().top);
  expect(Math.abs(top)).toBeLessThanOrEqual(1);
});

test('when something never arrives, the page opens anyway', async ({ page }) => {
  await neverAnswerForTheCaseModel(page);
  await page.goto('/');
  await expect(screen(page)).toBeVisible();
  await left(page);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  // Journey settles for its list.
  await expect(page.getByRole('region', { name: 'Journey' })).not.toHaveAttribute('data-cascade');
});

test('with reduced motion the percentage stands still, with no stream, and the screen leaves', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(percentage(page)).toHaveText(/^\d{1,3}%$/);
  await expect(screen(page).locator('canvas')).toBeHidden();
  // In the middle of the screen, whatever it reads.
  const { width, height } = page.viewportSize()!;
  const box = (await percentage(page).boundingBox())!;
  expect(Math.abs(box.x + box.width / 2 - width / 2)).toBeLessThanOrEqual(1);
  expect(Math.abs(box.y + box.height / 2 - height / 2)).toBeLessThanOrEqual(1);

  await left(page);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('there is no Loading screen: the page is simply there', async ({ page }) => {
    await page.goto('/');
    await expect(screen(page)).toBeHidden();
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });
});

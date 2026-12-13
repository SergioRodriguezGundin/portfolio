import { expect, test, type Page } from './opened';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('the Name heading is the page heading', async ({ page }) => {
  const heading = page.getByRole('heading', { level: 1 });
  await expect(heading).toHaveCount(1);
  await expect(heading).toHaveText(/Sergio\s*Rodríguez\s*Gundín/);
  await expect(page.getByRole('region', { name: 'Intro' }).getByRole('heading', { level: 1 })).toBeVisible();
});

test('Intro reads "Software Engineer": the Role word and the Role sticker', async ({ page }) => {
  const intro = page.getByRole('region', { name: 'Intro' });
  await expect(intro.locator('[data-role-word]')).toHaveText('Software');
  await expect(intro.locator('[data-role-word]')).toBeVisible();
  await expect(intro.locator('[data-role-sticker]')).toHaveText('Engineer');
  await expect(intro.locator('[data-role-sticker]')).toBeVisible();

  // Assistive tech gets the role once, as plain text; the big words are decoration.
  await expect(intro.getByText('Software Engineer', { exact: true })).toBeAttached();
  await expect(intro.locator('[data-role-word]')).toHaveAttribute('aria-hidden', 'true');
  await expect(intro.locator('[data-role-sticker]')).toHaveAttribute('aria-hidden', 'true');
});

const connectLink = (page: Page) => page.getByRole('link', { name: 'Contact me on LinkedIn' });
/** Where the Connect ring's turning text is, as the page draws it. */
const turnOf = (page: Page) =>
  page.locator('[data-connect-ring-turn]').evaluate((el) => getComputedStyle(el).transform);

test('the Connect ring is one link to LinkedIn, in a new tab', async ({ page }) => {
  await expect(connectLink(page)).toBeVisible();
  await expect(connectLink(page)).toHaveAttribute('href', /linkedin\.com\/in\//);
  await expect(connectLink(page)).toHaveAttribute('target', '_blank');
  await expect(page.getByRole('link', { name: 'Email' })).toHaveCount(0);
  await expect(page.locator('a[href^="mailto:"]')).toHaveCount(0);
});

test('the Connect ring says "feel free to contact me" twice, to the eye only', async ({ page }) => {
  const ring = page.locator('[data-connect-ring]');
  await expect(ring.locator('text')).toHaveText(['feel free to contact me', 'feel free to contact me']);
  await expect(ring.locator('svg')).toHaveAttribute('aria-hidden', 'true');
});

test('the Connect ring stays on screen in every section', async ({ page }) => {
  for (const name of ['Intro', 'Journey', 'About']) {
    await page.getByRole('region', { name }).scrollIntoViewIfNeeded();
    await expect(connectLink(page)).toBeInViewport();
  }
});

test("the Connect ring's text turns", async ({ page }) => {
  const before = await turnOf(page);
  await page.waitForTimeout(500);
  expect(await turnOf(page)).not.toBe(before);
});

test("with reduced motion the Connect ring's text does not turn", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const before = await turnOf(page);
  await page.waitForTimeout(500);
  expect(await turnOf(page)).toBe(before);
});

test('the Connect ring shows its focus from the keyboard', async ({ page }) => {
  await page.keyboard.press('Tab');
  for (let i = 0; i < 40 && !(await connectLink(page).evaluate((el) => el === document.activeElement)); i++) {
    await page.keyboard.press('Tab');
  }
  await expect(connectLink(page)).toBeFocused();
  expect(await connectLink(page).evaluate((el) => getComputedStyle(el).outlineStyle)).toBe('solid');
});

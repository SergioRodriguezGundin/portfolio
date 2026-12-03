import { expect, test } from '@playwright/test';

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

test('the Connect bubble opens into LinkedIn and Email', async ({ page }) => {
  const toggle = page.getByRole('button', { name: "Let's connect" });
  await expect(toggle).toBeVisible();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(page.getByRole('link', { name: 'LinkedIn' })).toBeHidden();

  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute('href', /linkedin\.com\/in\//);
  await expect(page.getByRole('link', { name: 'Email' })).toHaveAttribute('href', /^mailto:/);
  await expect(page.getByRole('link', { name: 'Email' })).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
});

test('the Connect bubble opens from the keyboard', async ({ page }) => {
  const toggle = page.getByRole('button', { name: "Let's connect" });
  await toggle.focus();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByRole('link', { name: 'LinkedIn' })).toBeVisible();
});

test('the Connect bubble stays on screen in every section', async ({ page }) => {
  const toggle = page.getByRole('button', { name: "Let's connect" });
  for (const name of ['Intro', 'Journey', 'About']) {
    await page.getByRole('region', { name }).scrollIntoViewIfNeeded();
    await expect(toggle).toBeInViewport();
  }
});

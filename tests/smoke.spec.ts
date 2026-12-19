import { expect, test } from '@playwright/test';

// The only test: the built site opens and everything on it arrives. What the site does and why is
// in GLOSSARY.md and docs/adr, not in tests.
test('the page loads, and all its parts arrive', async ({ page }) => {
  const problems: string[] = [];
  page.on('pageerror', (error) => problems.push(error.message));
  page.on('response', (response) => {
    if (response.status() >= 400) problems.push(`${response.status()} ${response.url()}`);
  });

  await page.goto('/');
  await expect(page.locator('[data-loading-screen]')).toBeHidden({ timeout: 60_000 });

  const intro = page.getByRole('region', { name: 'Intro' });
  await expect(intro.getByRole('heading', { level: 1 })).toBeVisible();
  const portrait = intro.getByRole('img', { name: 'Low-poly portrait of Sergio' });
  await expect.poll(() => portrait.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  await expect(page.locator('[data-connect-ring]')).toBeVisible();

  const journey = page.getByRole('region', { name: 'Journey' });
  await expect(journey.locator('article')).toHaveCount(6);
  // The Cascade. Without a graphics card it is drawn in software, and takes its time to appear.
  await expect(journey.locator('canvas[aria-hidden="true"]')).toBeAttached({ timeout: 60_000 });

  expect(problems).toEqual([]);
});

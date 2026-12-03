import { expect, test, type Page } from '@playwright/test';

const planet = (page: Page) => page.locator('canvas[data-dots]');

/** Scrolls the window to one of the page's stops, and lets a frame pass. */
async function scrollTo(page: Page, where: 'top' | 'middle of Journey' | 'end') {
  await page.evaluate((where) => {
    const journey = document.querySelector<HTMLElement>('#journey')!;
    const top =
      where === 'top'
        ? 0
        : where === 'end'
          ? document.documentElement.scrollHeight
          : journey.offsetTop + (journey.offsetHeight - innerHeight) / 2;
    window.scrollTo({ top, behavior: 'instant' });
    return new Promise((resolve) => requestAnimationFrame(resolve));
  }, where);
}

test('the Planet is in the same place and at the same size from the top of the page to its end', async ({ page }) => {
  await page.goto('/');
  await expect(planet(page)).toHaveAttribute('data-dots', 'ready');
  const viewport = page.viewportSize()!;

  await scrollTo(page, 'top');
  const atTop = (await planet(page).boundingBox())!;
  expect(atTop.width).toBeGreaterThan(0);
  expect(atTop.height).toBeGreaterThan(0);
  expect(atTop.y).toBeLessThanOrEqual(0);
  expect(atTop.x + atTop.width).toBeGreaterThanOrEqual(viewport.width - 1);

  for (const where of ['middle of Journey', 'end'] as const) {
    await scrollTo(page, where);
    expect(await page.evaluate(() => scrollY)).toBeGreaterThan(viewport.height / 2);
    await expect(planet(page)).toBeInViewport();
    expect(await planet(page).boundingBox()).toEqual(atTop);
  }
});

test('with reduced motion the Planet is part of Intro and scrolls away with it', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const intro = page.getByRole('region', { name: 'Intro' });
  await expect(intro.locator('canvas[data-dots="ready"]')).toBeAttached();

  await scrollTo(page, 'middle of Journey');
  await expect(planet(page)).not.toBeInViewport();
});

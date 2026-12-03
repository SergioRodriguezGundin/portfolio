import { expect, test } from '@playwright/test';

const sections = [
  { id: 'intro', name: 'Intro' },
  { id: 'journey', name: 'Journey' },
  { id: 'about', name: 'About' },
];

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('the page is the three sections, in order, each with its anchor', async ({ page }) => {
  const ids = await page.locator('main > section').evaluateAll((els) => els.map((el) => el.id));
  expect(ids).toEqual(sections.map((s) => s.id));

  for (const { id, name } of sections) {
    await expect(page.getByRole('region', { name })).toHaveAttribute('id', id);
  }
});

test('every section is at least one screen tall', async ({ page }) => {
  const viewport = page.viewportSize()!;
  for (const { name } of sections) {
    const box = await page.getByRole('region', { name }).boundingBox();
    expect(box!.height).toBeGreaterThanOrEqual(viewport.height);
  }
});

test('an anchor scrolls its section into view', async ({ page }) => {
  await page.goto('/#journey');
  // Journey is taller than a screen, so "in view" means it starts at the top and fills the screen.
  const journey = page.getByRole('region', { name: 'Journey' });
  const viewport = page.viewportSize()!;
  await expect(async () => {
    const box = (await journey.boundingBox())!;
    expect(Math.abs(box.y)).toBeLessThanOrEqual(1);
    expect(box.y + box.height).toBeGreaterThanOrEqual(viewport.height);
  }).toPass({ timeout: 20_000 });
});

test('Intro shows the portrait, resting on its bottom edge', async ({ page }) => {
  const intro = page.getByRole('region', { name: 'Intro' });
  const portrait = intro.getByRole('img', { name: 'Low-poly portrait of Sergio' });
  await expect(portrait).toBeVisible();
  expect(await portrait.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);

  // Wait for the entrance to finish before measuring.
  const frame = intro.locator('[data-portrait]');
  await frame.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
  const introBox = (await intro.boundingBox())!;
  const box = (await frame.boundingBox())!;
  expect(Math.abs(box.y + box.height - (introBox.y + introBox.height))).toBeLessThanOrEqual(1);
});

test('with reduced motion the portrait stays a plain image', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  const frame = page.locator('[data-portrait]');
  await expect(frame.getByRole('img', { name: 'Low-poly portrait of Sergio' })).toBeVisible();
  // The trail's script has run by the time the page has loaded, and it has left the image in place.
  await page.waitForLoadState('networkidle');
  await expect(frame).not.toHaveAttribute('data-portrait', 'ready');
  await expect(frame.locator('canvas')).toBeHidden();
});

test('the pointer leaves the Portrait trail on the portrait', async ({ page }) => {
  const frame = page.locator('[data-portrait="ready"]');
  await expect(frame).toBeVisible();
  await frame.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));

  const box = (await frame.boundingBox())!;
  // The part of the portrait on screen. Not an element screenshot: on mobile the portrait is wider
  // than the viewport, so Playwright would resize the viewport to fit it, and a resize clears the trail.
  const viewport = page.viewportSize()!;
  const x = Math.max(0, box.x);
  const clip = {
    x,
    y: box.y,
    width: Math.min(viewport.width, box.x + box.width) - x,
    height: Math.min(viewport.height, box.y + box.height) - box.y,
  };
  const before = await page.screenshot({ clip });
  await page.mouse.move(box.x + box.width / 2, box.y + box.height * 0.45);
  await page.mouse.move(box.x + box.width / 2 + 12, box.y + box.height * 0.45 + 12);
  await expect(async () => {
    expect(Buffer.compare(before, await page.screenshot({ clip }))).not.toBe(0);
  }).toPass({ timeout: 10_000 });
});

test('there is no theme switch', async ({ page }) => {
  await expect(page.getByRole('button', { name: /theme/i })).toHaveCount(0);
  await expect(page.locator('html')).not.toHaveAttribute('data-theme', /.*/);
});

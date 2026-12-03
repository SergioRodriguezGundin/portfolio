import { expect, test, type Page } from '@playwright/test';
import { silhouetteAt } from '../../src/scripts/ribbon-silhouette';

const CELL = 8;
const PAPER_TINT = [225, 229, 218];

const grid = (page: Page) => page.locator('canvas[data-grid]');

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

/** The Grid as it is drawn at this moment. */
const drawing = (page: Page) => grid(page).evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL());

/** Counts the pixels in a box (in screen coordinates) that belong to a square that is not at rest. */
async function awakeIn(page: Page, box: { x: number; y: number; width: number; height: number }) {
  return grid(page).evaluate(
    (canvas: HTMLCanvasElement, { box, rest }) => {
      const rect = canvas.getBoundingClientRect();
      const scale = canvas.width / rect.width;
      const data = canvas
        .getContext('2d')!
        .getImageData(
          Math.round((box.x - rect.x) * scale),
          Math.round((box.y - rect.y) * scale),
          Math.round(box.width * scale),
          Math.round(box.height * scale),
        ).data;
      let awake = 0;
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] && (data[i] !== rest[0] || data[i + 1] !== rest[1] || data[i + 2] !== rest[2])) awake++;
      }
      return awake;
    },
    { box, rest: PAPER_TINT },
  );
}

test('the Grid is in the same place and at the same size from the top of the page to its end', async ({ page }) => {
  await page.goto('/');
  await expect(grid(page)).toHaveAttribute('data-grid', 'ready');
  const viewport = page.viewportSize()!;

  await scrollTo(page, 'top');
  const atTop = (await grid(page).boundingBox())!;
  expect(atTop.x).toBeLessThanOrEqual(0);
  expect(atTop.y).toBeLessThanOrEqual(0);
  expect(atTop.x + atTop.width).toBeGreaterThanOrEqual(viewport.width - 1);
  expect(atTop.y + atTop.height).toBeGreaterThanOrEqual(viewport.height - 1);

  for (const where of ['middle of Journey', 'end'] as const) {
    await scrollTo(page, where);
    expect(await page.evaluate(() => scrollY)).toBeGreaterThan(viewport.height / 2);
    await expect(grid(page)).toBeInViewport();
    expect(await grid(page).boundingBox()).toEqual(atTop);
  }
});

test('the Ribbon moves', async ({ page }) => {
  await page.goto('/');
  await expect(grid(page)).toHaveAttribute('data-grid', 'ready');
  const before = await drawing(page);
  await expect.poll(() => drawing(page)).not.toBe(before);
});

test('the Ribbon never leaves the Ribbon silhouette', async ({ page }) => {
  await page.goto('/');
  await expect(grid(page)).toHaveAttribute('data-grid', 'ready');
  const { width, height } = page.viewportSize()!;

  // Per column of the Grid, the rows the silhouette covers, with a cell to spare.
  const columns = Array.from({ length: Math.ceil(width / CELL) }, (_, x) => {
    const { top, bottom } = silhouetteAt(((x + 0.5) * CELL) / width, width, height);
    return { top: top - CELL, bottom: bottom + CELL };
  });

  for (let moment = 0; moment < 3; moment++) {
    const { inside, outside } = await grid(page).evaluate(
      (canvas: HTMLCanvasElement, { columns, cell, rest }) => {
        const scale = canvas.width / canvas.getBoundingClientRect().width;
        const { data, width } = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height);
        const count = { inside: 0, outside: 0 };
        for (let i = 0; i < data.length; i += 4) {
          if (!data[i + 3] || (data[i] === rest[0] && data[i + 1] === rest[1] && data[i + 2] === rest[2])) continue;
          const x = ((i / 4) % width) / scale;
          const y = Math.floor(i / 4 / width) / scale;
          const column = columns[Math.min(columns.length - 1, Math.floor(x / cell))];
          count[y >= column.top && y <= column.bottom ? 'inside' : 'outside']++;
        }
        return count;
      },
      { columns, cell: CELL, rest: PAPER_TINT },
    );
    expect(inside).toBeGreaterThan(0);
    expect(outside).toBe(0);
    await page.waitForTimeout(700);
  }
});

test('the Pointer halo wakes the squares under the pointer', async ({ page, hasTouch }) => {
  test.skip(hasTouch, 'Screens without a pointer have no Pointer halo.');
  await page.goto('/');
  await expect(grid(page)).toHaveAttribute('data-grid', 'ready');
  const { width, height } = page.viewportSize()!;

  // Well outside the Ribbon silhouette, so only the halo can wake these squares.
  const at = { x: Math.round(width * 0.8), y: Math.round(height * 0.75) };
  const box = { x: at.x - 24, y: at.y - 24, width: 48, height: 48 };
  expect(await awakeIn(page, box)).toBe(0);

  await page.mouse.move(at.x - 40, at.y);
  await page.mouse.move(at.x, at.y);
  await expect.poll(() => awakeIn(page, box)).toBeGreaterThan(0);
});

test('with reduced motion the Grid is part of Intro, still, and scrolls away with it', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const intro = page.getByRole('region', { name: 'Intro' });
  await expect(intro.locator('canvas[data-grid="ready"]')).toBeAttached();
  const { width, height } = page.viewportSize()!;

  const before = await drawing(page);
  await page.mouse.move(width * 0.8, height * 0.75);
  await page.mouse.move(width * 0.8 + 10, height * 0.75);
  await page.waitForTimeout(700);
  expect(await drawing(page)).toBe(before);

  await scrollTo(page, 'middle of Journey');
  await expect(grid(page)).not.toBeInViewport();
});

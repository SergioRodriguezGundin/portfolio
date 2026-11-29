import { expect, test, type Page } from '@playwright/test';

// Most recent first. The literals are the spec's, not read from the content.
const names = ['Fanship', 'Celonis', 'Dixper', 'La Liga Fantasy', 'Bankinter', 'Dreamfit'];
const LAST = names.length - 1;

const journeyOf = (page: Page) => page.getByRole('region', { name: 'Journey' });
/** The entry the section marks as the Active Case's. */
const activeEntry = (page: Page) => journeyOf(page).locator('article[aria-current="true"]');
/** The 3D scene's canvas; the flat Covers are canvases too, but they are images to assistive technology. */
const sceneCanvas = (page: Page) => journeyOf(page).locator('canvas[aria-hidden="true"]');

/** Waits for Journey to upgrade to the Cascade. The scene's code is fetched late, so allow it time. */
const upgraded = (page: Page) => expect(sceneCanvas(page)).toBeAttached({ timeout: 20_000 });

/** Scrolls the page to a scroll step of Journey: 0 is its top, and a step is 70% of the viewport height. */
async function scrollToStep(page: Page, step: number) {
  await page.evaluate((step) => {
    const top = document.querySelector('#journey')!.getBoundingClientRect().top + window.scrollY;
    window.scrollTo(0, top + step * window.innerHeight * 0.7);
  }, step);
}

async function expectActive(page: Page, index: number) {
  await expect(activeEntry(page).getByRole('heading')).toHaveText(names[index]);
  await expect(journeyOf(page).getByText(`0${index + 1} / 06`)).toBeVisible();
}

test.describe('with 3D available and no reduced-motion preference', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await upgraded(page);
  });

  test('on arrival the first project is the Active Case', async ({ page }) => {
    await scrollToStep(page, 0);
    await expectActive(page, 0);
  });

  test('each scroll step makes the next project the Active Case, and scrolling back the previous', async ({ page }) => {
    await scrollToStep(page, 1);
    await expectActive(page, 1);
    await scrollToStep(page, 2);
    await expectActive(page, 2);
    await scrollToStep(page, 1);
    await expectActive(page, 1);
  });

  test('the section stays pinned through its steps and lets go after the last', async ({ page }) => {
    const journey = journeyOf(page);
    const viewport = page.viewportSize()!;

    await scrollToStep(page, 3);
    await expect(sceneCanvas(page)).toBeInViewport({ ratio: 0.99 });

    // At the last step the section ends exactly at the bottom of the screen: the page carries on from here.
    await scrollToStep(page, LAST);
    await expectActive(page, LAST);
    await expect(async () => {
      const box = (await journey.boundingBox())!;
      expect(Math.abs(box.y + box.height - viewport.height)).toBeLessThanOrEqual(1);
    }).toPass();
  });

  test('scrolling back above the section leaves it, with the first project the Active Case', async ({ page }) => {
    await scrollToStep(page, 2);
    await expectActive(page, 2);
    await scrollToStep(page, -1);
    await expectActive(page, 0);
    const box = (await journeyOf(page).boundingBox())!;
    expect(box.y).toBeGreaterThan(page.viewportSize()!.height * 0.5);
  });

  test('the details card shows only the Active Case\x27s entry', async ({ page }) => {
    await scrollToStep(page, 1);
    await expectActive(page, 1);
    const entries = journeyOf(page).getByRole('article');
    for (const i of names.keys()) {
      await expect(entries.nth(i)).toHaveCSS('opacity', i === 1 ? '1' : '0');
    }
    // The flat Covers have given way to the canvas.
    await expect(journeyOf(page).getByRole('img', { name: /^Cover of/ })).toHaveCount(0);
  });

  test('every entry stays in the accessibility tree and the canvas is hidden from it', async ({ page }) => {
    const journey = journeyOf(page);
    for (const step of [0, 3]) {
      await scrollToStep(page, step);
      await expectActive(page, step);
      await expect(journey.getByRole('heading')).toHaveText(names);
      await expect(journey.getByRole('article')).toHaveCount(names.length);
    }
    await expect(sceneCanvas(page)).toHaveCount(1);
    await expect(journey.locator('canvas:not([aria-hidden="true"]):not([role="img"])')).toHaveCount(0);
  });
});

test('a link to #journey lands on the section with the first project the Active Case', async ({ page }) => {
  await page.goto('/#journey');
  await upgraded(page);
  await expectActive(page, 0);
  await expect(async () => {
    expect(Math.abs((await journeyOf(page).boundingBox())!.y)).toBeLessThanOrEqual(1);
  }).toPass();
});

/** Journey as the list from ticket 01: no canvas, nothing pinned, every project and Cover on show. */
async function expectTheList(page: Page) {
  const journey = journeyOf(page);
  const covers = journey.getByRole('img', { name: /^Cover of/ });
  await expect(covers).toHaveCount(names.length);
  for (const i of names.keys()) await expect(covers.nth(i)).toHaveAttribute('data-cover', 'ready');

  await expect(sceneCanvas(page)).toHaveCount(0);
  await expect(activeEntry(page)).toHaveCount(0);
  await expect(journey.getByText('01 / 06')).toBeHidden();
  await expect(journey.getByRole('heading')).toHaveText(names);
  for (const i of names.keys()) {
    await expect(journey.getByRole('article').nth(i)).toHaveCSS('opacity', '1');
    await expect(covers.nth(i)).toBeVisible();
  }

  // Not pinned: the first entry scrolls away with the page.
  await scrollToStep(page, 0);
  const first = journey.getByRole('heading', { name: 'Fanship', exact: true });
  const before = (await first.boundingBox())!.y;
  await scrollToStep(page, 1);
  const after = (await first.boundingBox())!.y;
  expect(before - after).toBeCloseTo(page.viewportSize()!.height * 0.7, 0);
}

test('with reduced motion, Journey is the list', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expectTheList(page);
});

test('where 3D cannot be drawn, Journey is the list', async ({ page }) => {
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
      return type.includes('webgl') ? null : getContext.call(this, type as '2d', ...(rest as []));
    } as typeof getContext;
  });
  await page.goto('/');
  await expectTheList(page);
});

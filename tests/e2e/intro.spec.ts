import { expect, test, type Locator, type Page } from '@playwright/test';

const PALETTE = { ultramarine: [9, 16, 236], tennisBall: [215, 237, 49] };

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

/** Counts the dot field's pixels of each palette colour inside a box given in page coordinates. */
async function dotsIn(page: Page, intro: Locator, box?: { x: number; y: number; width: number; height: number }) {
  return intro.locator('canvas[data-dots]').evaluate(
    (canvas: HTMLCanvasElement, { box, palette }) => {
      const rect = canvas.getBoundingClientRect();
      const scale = canvas.width / rect.width;
      const area = box ?? { x: rect.x, y: rect.y, width: rect.width, height: rect.height };
      const x = Math.max(0, Math.floor((area.x - rect.x) * scale));
      const y = Math.max(0, Math.floor((area.y - rect.y) * scale));
      const data = canvas
        .getContext('2d')!
        .getImageData(x, y, Math.ceil(area.width * scale), Math.ceil(area.height * scale)).data;
      const count = { ultramarine: 0, tennisBall: 0 };
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] === 0) continue;
        for (const [name, [r, g, b]] of Object.entries(palette)) {
          if (data[i] === r && data[i + 1] === g && data[i + 2] === b) count[name as keyof typeof count]++;
        }
      }
      return count;
    },
    { box, palette: PALETTE },
  );
}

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

test('the dot field has ultramarine and tennis-ball dots, starting top-right', async ({ page }) => {
  const intro = page.getByRole('region', { name: 'Intro' });
  await expect(intro.locator('canvas[data-dots="ready"]')).toBeAttached();
  const box = (await intro.boundingBox())!;

  const all = await dotsIn(page, intro);
  expect(all.ultramarine).toBeGreaterThan(0);
  expect(all.tennisBall).toBeGreaterThan(0);

  const half = { ...box, width: box.width / 2, height: box.height / 2 };
  const topRight = await dotsIn(page, intro, { ...half, x: box.x + box.width / 2 });
  const bottomLeft = await dotsIn(page, intro, { ...half, y: box.y + box.height / 2 });
  expect(topRight.ultramarine).toBeGreaterThan(0);
  expect(bottomLeft.ultramarine + bottomLeft.tennisBall).toBe(0);
});

test('no dots run under the Name heading', async ({ page }) => {
  const intro = page.getByRole('region', { name: 'Intro' });
  await expect(intro.locator('canvas[data-dots="ready"]')).toBeAttached();
  const heading = (await intro.getByRole('heading', { level: 1 }).boundingBox())!;
  const under = await dotsIn(page, intro, heading);
  expect(under.ultramarine + under.tennisBall).toBe(0);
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
  for (const name of ['Intro', 'About', 'Journey']) {
    await page.getByRole('region', { name }).scrollIntoViewIfNeeded();
    await expect(toggle).toBeInViewport();
  }
});

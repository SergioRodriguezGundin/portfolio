import { expect, test, type Locator } from '@playwright/test';

// Most recent first. The literals are the spec's, not read from the content.
const projects = [
  { name: 'Fanship', employer: 'Dixper', role: 'Lead Software Engineer', period: '2025 - Present' },
  { name: 'Celonis', employer: 'Celonis', role: 'Software Engineer', period: 'Jun 2024 - Apr 2025' },
  { name: 'Dixper', employer: 'Dixper', role: 'Software Engineer & Squad Lead', period: '2020 - 2024' },
  { name: 'La Liga Fantasy', employer: 'Secture', role: 'Frontend Developer', period: '2018 - 2020' },
  { name: 'Bankinter', employer: 'Sopra Steria', role: 'Frontend Developer', period: '2016 - 2018' },
  { name: 'Dreamfit', employer: 'Webtools', role: 'Frontend Developer', period: '2015 - 2016' },
];

// These read Journey as the list: what ships to every visitor, and what stays on screen
// without 3D or with reduced motion. The Cascade it upgrades to is in cascade.spec.ts.
test.use({ reducedMotion: 'reduce' });

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('Journey lists the six projects, most recent first', async ({ page }) => {
  const journey = page.getByRole('region', { name: 'Journey' });
  await expect(journey.getByRole('heading')).toHaveText(projects.map((p) => p.name));
});

test('each project gives its employer, role and period', async ({ page }) => {
  const entries = page.getByRole('region', { name: 'Journey' }).getByRole('article');
  await expect(entries).toHaveCount(projects.length);

  for (const [i, project] of projects.entries()) {
    const entry = entries.nth(i);
    await expect(entry.getByRole('heading', { name: project.name, exact: true })).toBeVisible();
    for (const [term, value] of [
      ['Employer', project.employer],
      ['Role', project.role],
      ['Period', project.period],
    ]) {
      const definition = entry.locator(`dt:text-is("${term}") + dd`);
      await expect(definition).toHaveText(value);
      await expect(definition).toBeVisible();
    }
  }
});

test('Fanship and Dixper are separate entries with the same employer', async ({ page }) => {
  const journey = page.getByRole('region', { name: 'Journey' });
  const employerOf = (name: string) =>
    journey
      .getByRole('article')
      .filter({ has: page.getByRole('heading', { name, exact: true }) })
      .locator('dt:text-is("Employer") + dd');

  await expect(employerOf('Fanship')).toHaveText('Dixper');
  await expect(employerOf('Dixper')).toHaveText('Dixper');
});

test('an entry gives the project\x27s description, stack and milestones', async ({ page }) => {
  const celonis = page
    .getByRole('region', { name: 'Journey' })
    .getByRole('article')
    .filter({ has: page.getByRole('heading', { name: 'Celonis', exact: true }) });

  await expect(celonis.getByText(/leading provider of process mining software/).first()).toBeVisible();
  await expect(celonis.getByRole('list', { name: 'Stack' }).getByRole('listitem')).toHaveText([
    'TypeScript',
    'Angular',
    'Nx monorepo',
  ]);
  const milestones = celonis.getByRole('list', { name: 'Milestones' });
  for (const text of ['Excellence in Every Step', 'Improved code quality', 'International team', 'Customer centric']) {
    await expect(milestones.getByText(text, { exact: true })).toBeVisible();
  }
});

/** The colour of one pixel of a Cover, at a point given as fractions of its width and height. */
function pixelAt(cover: Locator, x: number, y: number) {
  return cover.evaluate(
    (canvas: HTMLCanvasElement, at) => {
      const data = canvas
        .getContext('2d')!
        .getImageData(Math.floor(canvas.width * at.x), Math.floor(canvas.height * at.y), 1, 1).data;
      return [data[0], data[1], data[2]];
    },
    { x, y },
  );
}

const NIGHT = [1, 3, 0];
const PAPER = [238, 241, 233];
// Dixper's brand colour, the one its own logo file is drawn in.
const DIXPER = [20, 245, 191];

test('each entry shows its Cover', async ({ page }) => {
  const entries = page.getByRole('region', { name: 'Journey' }).getByRole('article');
  for (const [i, project] of projects.entries()) {
    const cover = entries.nth(i).getByRole('img', { name: `Cover of ${project.name}` });
    await expect(cover).toBeVisible();
    await expect(cover).toHaveAttribute('data-cover', 'ready');
  }
});

test('a Cover is its brand colour, with the logo top-left and the Name band across the bottom', async ({ page }) => {
  const cover = page.getByRole('img', { name: 'Cover of Dixper' });
  await expect(cover).toHaveAttribute('data-cover', 'ready');

  // With no Cover illustration, the Cover is a flat fill in the brand colour.
  expect(await pixelAt(cover, 0.5, 0.45)).toEqual(DIXPER);
  expect(await pixelAt(cover, 0.95, 0.05)).toEqual(DIXPER);

  // The Name band runs the full width of the bottom.
  for (const x of [0.005, 0.5, 0.995]) {
    expect(await pixelAt(cover, x, 0.99)).toEqual(NIGHT);
  }

  // The Cover logo sits in a night box in the top-left corner, drawn in its own colour.
  const logo = await cover.evaluate(
    (canvas: HTMLCanvasElement, { night, brand }) => {
      const w = Math.floor(canvas.width / 2);
      const h = Math.floor(canvas.height / 3);
      const data = canvas.getContext('2d')!.getImageData(0, 0, w, h).data;
      const is = (i: number, [r, g, b]: number[]) => data[i] === r && data[i + 1] === g && data[i + 2] === b;
      const box = { left: w, top: h, right: 0, bottom: 0 };
      for (let i = 0; i < data.length; i += 4) {
        if (!is(i, night)) continue;
        const x = (i / 4) % w;
        const y = Math.floor(i / 4 / w);
        box.left = Math.min(box.left, x);
        box.top = Math.min(box.top, y);
        box.right = Math.max(box.right, x);
        box.bottom = Math.max(box.bottom, y);
      }
      let inBrand = 0;
      for (let y = box.top; y <= box.bottom; y++) {
        for (let x = box.left; x <= box.right; x++) if (is((y * w + x) * 4, brand)) inBrand++;
      }
      return { box, inBrand, w, h };
    },
    { night: NIGHT, brand: DIXPER },
  );
  expect(logo.box.left).toBeGreaterThan(0);
  expect(logo.box.top).toBeGreaterThan(0);
  expect(logo.box.right).toBeLessThan(logo.w - 1);
  expect(logo.box.bottom).toBeLessThan(logo.h - 1);
  expect(logo.inBrand).toBeGreaterThan(100);
});

test('the Name band carries the name, drawn once the display typeface has loaded', async ({ page }) => {
  const cover = page.getByRole('img', { name: 'Cover of Fanship' });
  await expect(cover).toHaveAttribute('data-cover', 'ready');
  expect(await page.evaluate(() => document.fonts.check('400 32px Audiowide'))).toBe(true);

  // Paper text on the night band.
  const paper = await cover.evaluate((canvas: HTMLCanvasElement, [r, g, b]) => {
    const top = Math.floor(canvas.height * 0.86);
    const data = canvas.getContext('2d')!.getImageData(0, top, canvas.width, canvas.height - top).data;
    let count = 0;
    for (let i = 0; i < data.length; i += 4) if (data[i] === r && data[i + 1] === g && data[i + 2] === b) count++;
    return count;
  }, PAPER);
  expect(paper).toBeGreaterThan(200);
});

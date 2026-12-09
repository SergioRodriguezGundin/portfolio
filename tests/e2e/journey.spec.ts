import { expect, test, type Locator } from './opened';

// Most recent first. The literals are what Sergio confirmed, not read from the content.
// `colour` is the project's third-party brand colour, as the Cover's fill is read back.
const projects = [
  { name: 'Fanship', employer: 'Dixper', role: 'Lead Software Engineer', period: '2025 - Present', colour: [56, 91, 143] },
  { name: 'Celonis', employer: 'Celonis', role: 'Software Engineer', period: 'Jun 2024 - Apr 2025', colour: [89, 254, 77] },
  { name: 'Dixper', employer: 'Dixper', role: 'Software Engineer & Squad Lead', period: '2020 - 2024', colour: [20, 245, 191] },
  { name: 'La Liga Fantasy', employer: 'Secture', role: 'Frontend Developer', period: '2018 - 2020', colour: [255, 73, 66] },
  { name: 'Bankinter', employer: 'Sopra Steria', role: 'Frontend Developer', period: '2016 - 2018', colour: [255, 130, 28] },
  { name: 'Dreamfit', employer: 'Webtools', role: 'Frontend Developer', period: '2015 - 2016', colour: [132, 189, 0] },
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

test('Fanship is described with its real description, stack and milestones', async ({ page }) => {
  const journey = page.getByRole('region', { name: 'Journey' });
  const fanship = journey
    .getByRole('article')
    .filter({ has: page.getByRole('heading', { name: 'Fanship', exact: true }) });

  await expect(fanship.getByText(/bring the e-sports community closer to its favourite teams/)).toBeVisible();
  await expect(fanship.getByRole('list', { name: 'Stack' }).getByRole('listitem')).toHaveText([
    'Electron',
    'Angular 21',
    'Supabase',
    'Spine',
  ]);
  const milestones = fanship.getByRole('list', { name: 'Milestones' });
  for (const text of [
    'Counter-Strike events in real time',
    'Game events read live as they happen',
    'Game UI replaced with a custom one built from Spine assets',
  ]) {
    await expect(milestones.getByText(text, { exact: true })).toBeVisible();
  }

  await expect(journey.getByText(/placeholder|still to come/i)).toHaveCount(0);
});

test('an entry lists its project\x27s key ideas, the words of its Disc stickers', async ({ page }) => {
  const entryOf = (name: string) =>
    page
      .getByRole('region', { name: 'Journey' })
      .getByRole('article')
      .filter({ has: page.getByRole('heading', { name, exact: true }) });

  // The literals are the spec's, not read from the content.
  for (const [name, ideas] of [
    ['Fanship', ['Real-time game events', 'Custom game UI', 'Lead Engineer']],
    ['La Liga Fantasy', ['+200K users', 'Angular to Next.js', 'Worldwide audience']],
  ] as const) {
    const list = entryOf(name).getByRole('list', { name: 'Key ideas' });
    await expect(list).toBeVisible();
    await expect(list.getByRole('listitem')).toHaveText([...ideas]);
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
// Fanship's logo is white, not its brand colour.
const FANSHIP_LOGO = [244, 244, 244];
const colourOf = (name: string) => projects.find((p) => p.name === name)!.colour;

/** How many pixels of a Cover are exactly `colour`, inside a box given as fractions of its width and height. */
function inkIn(cover: Locator, colour: number[], box: { left: number; top: number; right: number; bottom: number }) {
  return cover.evaluate(
    (canvas: HTMLCanvasElement, { colour: [r, g, b], box }) => {
      const [x, y] = [Math.floor(canvas.width * box.left), Math.floor(canvas.height * box.top)];
      const [w, h] = [Math.ceil(canvas.width * box.right) - x, Math.ceil(canvas.height * box.bottom) - y];
      const data = canvas.getContext('2d')!.getImageData(x, y, w, h).data;
      let count = 0;
      for (let i = 0; i < data.length; i += 4) if (data[i] === r && data[i + 1] === g && data[i + 2] === b) count++;
      return count;
    },
    { colour, box },
  );
}

// The parts of a Cover, as fractions of its width and height.
const STRIP_LOGO = { left: 0, top: 0, right: 0.5, bottom: 0.12 };
const CORNER = { left: 0.66, top: 0, right: 1, bottom: 0.12 };
const CORNER_PIXELS = [[0.7, 0.01], [0.82, 0.06], [0.995, 0.005], [0.995, 0.115], [0.6, 0.115]];
const TITLE = { left: 0, top: 0.13, right: 1, bottom: 0.43 };

test('each entry shows its Cover', async ({ page }) => {
  const entries = page.getByRole('region', { name: 'Journey' }).getByRole('article');
  for (const [i, project] of projects.entries()) {
    const cover = entries.nth(i).getByRole('img', { name: `Cover of ${project.name}` });
    await expect(cover).toBeVisible();
    await expect(cover).toHaveAttribute('data-cover', 'ready');
  }
});

test('the ground of each Cover is its third-party brand colour', async ({ page }) => {
  for (const project of projects) {
    const cover = page.getByRole('img', { name: `Cover of ${project.name}` });
    await expect(cover).toHaveAttribute('data-cover', 'ready');
    // Beside the Cover title and beside the illustration's panel.
    expect(await pixelAt(cover, 0.995, 0.3), project.name).toEqual(project.colour);
    expect(await pixelAt(cover, 0.005, 0.7), project.name).toEqual(project.colour);
  }
});

test('the Cover strip is paper with a night corner, and carries the Cover logo in night', async ({ page }) => {
  // Fanship's logo is white and Dixper's is its brand colour: on the strip both are printed in night.
  for (const name of ['Fanship', 'Dixper']) {
    const cover = page.getByRole('img', { name: `Cover of ${name}` });
    await expect(cover).toHaveAttribute('data-cover', 'ready');
    expect(await pixelAt(cover, 0.005, 0.005), name).toEqual(PAPER);
    expect(await pixelAt(cover, 0.995, 0.005), name).toEqual(NIGHT);
    expect(await inkIn(cover, NIGHT, STRIP_LOGO), name).toBeGreaterThan(500);
    expect(await inkIn(cover, FANSHIP_LOGO, STRIP_LOGO), name).toBe(0);
    expect(await inkIn(cover, colourOf(name), STRIP_LOGO), name).toBe(0);
  }
});

test('the night corner of the Cover strip is plain night, with nothing printed on it', async ({ page }) => {
  for (const project of projects) {
    const cover = page.getByRole('img', { name: `Cover of ${project.name}` });
    await expect(cover).toHaveAttribute('data-cover', 'ready');
    for (const [x, y] of CORNER_PIXELS) expect(await pixelAt(cover, x, y), project.name).toEqual(NIGHT);
    expect(await inkIn(cover, project.colour, CORNER), project.name).toBe(0);
    expect(await inkIn(cover, PAPER, CORNER), project.name).toBe(0);
  }
});

test('the Cover title is the name in night, or in paper where the brand colour is dark', async ({ page }) => {
  expect(await page.evaluate(() => document.fonts.check('400 32px Audiowide'))).toBe(true);
  for (const project of projects) {
    const cover = page.getByRole('img', { name: `Cover of ${project.name}` });
    await expect(cover).toHaveAttribute('data-cover', 'ready');
    // Only Fanship's blue is too dark for night.
    const [ink, other] = project.name === 'Fanship' ? [PAPER, NIGHT] : [NIGHT, PAPER];
    expect(await inkIn(cover, ink, TITLE), project.name).toBeGreaterThan(10000);
    expect(await inkIn(cover, other, TITLE), project.name).toBe(0);
  }
});

// The panel of the Cover illustration, as fractions of the Cover.
const PANEL = { left: 0.02, top: 452 / 1024, right: 0.98, bottom: 1 };

test('each Cover illustration fills its panel in three inks, its pixels kept square', async ({ page }) => {
  for (const project of projects) {
    const cover = page.getByRole('img', { name: `Cover of ${project.name}` });
    await expect(cover).toHaveAttribute('data-cover', 'ready');
    const inks = await Promise.all([PAPER, project.colour, NIGHT].map((ink) => inkIn(cover, ink, PANEL)));
    // Nothing in between the three inks: the picture is not smoothed when it is drawn on the Cover.
    expect(inks[0] + inks[1] + inks[2], project.name).toBe(960 * 572);
    // No panel is left bare, and none is a flat fill.
    expect(inks.filter((ink) => ink > 960 * 572 * 0.05).length, project.name).toBeGreaterThan(1);
  }
});

test('the Cover illustration of La Liga Fantasy is drawn in its brand colour on paper', async ({ page }) => {
  const cover = page.getByRole('img', { name: 'Cover of La Liga Fantasy' });
  await expect(cover).toHaveAttribute('data-cover', 'ready');
  const pixels = 960 * 572;
  const [paper, brand, night] = await Promise.all(
    [PAPER, colourOf('La Liga Fantasy'), NIGHT].map((ink) => inkIn(cover, ink, PANEL)),
  );
  // Paper is the ground and the brand colour draws the figure; this picture has no shadow deep enough for night.
  expect(paper).toBeGreaterThan(pixels / 2);
  expect(brand).toBeGreaterThan(pixels / 5);
  expect(night).toBeLessThan(brand / 10);
});

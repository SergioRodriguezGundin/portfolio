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

/**
 * The night box of a Cover's logo, found in the Cover's top-left corner (`w` × `h` pixels),
 * and how many pixels inside it are exactly `colour`.
 */
function logoBox(cover: Locator, colour: number[]) {
  return cover.evaluate(
    (canvas: HTMLCanvasElement, { night, colour }) => {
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
      let inColour = 0;
      for (let y = box.top; y <= box.bottom; y++) {
        for (let x = box.left; x <= box.right; x++) if (is((y * w + x) * 4, colour)) inColour++;
      }
      return { box, inColour, w, h };
    },
    { night: NIGHT, colour },
  );
}

test('each entry shows its Cover', async ({ page }) => {
  const entries = page.getByRole('region', { name: 'Journey' }).getByRole('article');
  for (const [i, project] of projects.entries()) {
    const cover = entries.nth(i).getByRole('img', { name: `Cover of ${project.name}` });
    await expect(cover).toBeVisible();
    await expect(cover).toHaveAttribute('data-cover', 'ready');
  }
});

test('each Cover is filled with its third-party brand colour', async ({ page }) => {
  for (const project of projects) {
    const cover = page.getByRole('img', { name: `Cover of ${project.name}` });
    await expect(cover).toHaveAttribute('data-cover', 'ready');
    expect(await pixelAt(cover, 0.5, 0.45), project.name).toEqual(project.colour);
  }
});

test('the Cover of Fanship carries its Cover logo, drawn in its own colour', async ({ page }) => {
  const cover = page.getByRole('img', { name: 'Cover of Fanship' });
  await expect(cover).toHaveAttribute('data-cover', 'ready');

  // The logo is two arrowheads, a little wider than tall, so its night box is far from
  // the long strip a wordmark gets.
  const { box, inColour } = await logoBox(cover, FANSHIP_LOGO);
  const shape = (box.right - box.left + 1) / (box.bottom - box.top + 1);
  expect(shape).toBeGreaterThan(1.2);
  expect(shape).toBeLessThan(1.5);
  expect(inColour).toBeGreaterThan(1000);
});

test('a Cover is its brand colour, with the logo top-left and the Name band across the bottom', async ({ page }) => {
  const cover = page.getByRole('img', { name: 'Cover of Dixper' });
  await expect(cover).toHaveAttribute('data-cover', 'ready');
  const dixper = colourOf('Dixper');

  // With no Cover illustration, the Cover is a flat fill in the brand colour.
  expect(await pixelAt(cover, 0.5, 0.45)).toEqual(dixper);
  expect(await pixelAt(cover, 0.95, 0.05)).toEqual(dixper);

  // The Name band runs the full width of the bottom.
  for (const x of [0.005, 0.5, 0.995]) {
    expect(await pixelAt(cover, x, 0.99)).toEqual(NIGHT);
  }

  // The Cover logo sits in a night box in the top-left corner, drawn in its own colour.
  const logo = await logoBox(cover, dixper);
  expect(logo.box.left).toBeGreaterThan(0);
  expect(logo.box.top).toBeGreaterThan(0);
  expect(logo.box.right).toBeLessThan(logo.w - 1);
  expect(logo.box.bottom).toBeLessThan(logo.h - 1);
  expect(logo.inColour).toBeGreaterThan(100);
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

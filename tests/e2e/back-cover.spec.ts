import type { BackCoverLayout as Layout, BackCoverParts as Parts, Box } from '../../src/scripts/back-cover';
import { expect, test, type Page } from './opened';

// The printed sheet at the back of a Case: the right Spine, the Back cover and the left Spine,
// side by side as they are seen from behind. Each Spine is 13 mm of the sheet's 165.6.
const SPINE = 13 / 165.6;
const RIGHT_SPINE = { left: 0, right: SPINE };
const BACK_COVER = { left: SPINE, right: 1 - SPINE };
const LEFT_SPINE = { left: 1 - SPINE, right: 1 };
type Panel = typeof BACK_COVER;

const NIGHT = [1, 3, 0];
const PAPER = [238, 241, 233];
const FANSHIP = [56, 91, 143];

/** A picture of one flat colour, as an address. */
const flat = (colour: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" fill="${colour}"/></svg>`)}`;

/** A whole Back cover's parts, in Fanship's colour. */
const WHOLE: Parts = {
  name: 'Fanship',
  colours: ['#385b8f'],
  tagline: 'Every round counts twice',
  screenshots: [flat('#ff0000'), flat('#00ff00')],
  features: ['Counter-Strike events in real time', 'Agile Team'],
  stack: [{ name: 'Angular', icon: flat('#ff00ff') }, { name: 'Spine' }],
  credits: ['Dixper', 'Lead Software Engineer', '2025 - Present'],
};

/**
 * Composes a sheet in the page, as Journey does for the Cascade, and keeps it for the reads below.
 * Gives back where each part was printed, in the sheet's pixels.
 */
async function composeWhole(page: Page, parts: Parts): Promise<Layout> {
  if (!page.url().startsWith('http')) await page.goto('/');
  return page.evaluate(async (parts) => {
    // The development server gives the module as the page itself loads it.
    const { composeBackCover } = await import(/* @vite-ignore */ `${location.origin}/src/scripts/back-cover.ts`);
    const sheet = document.createElement('canvas');
    const layout = await composeBackCover(sheet, parts);
    (window as unknown as { sheet: HTMLCanvasElement }).sheet = sheet;
    return layout;
  }, parts);
}

/** Composes a sheet with the name alone, as its Tagline too: no Screenshots, features, stack or credits. */
function compose(page: Page, name: string, colour: string) {
  return composeWhole(page, { name, tagline: name, colours: [colour], screenshots: [], features: [], stack: [], credits: [] });
}

/** How many of a box's pixels are within `near` of `ink` in every channel, and how many are not. */
function count(page: Page, box: Box, ink: number[], near = 0) {
  return page.evaluate(
    ({ box, ink, near }) => {
      const { sheet } = window as unknown as { sheet: HTMLCanvasElement };
      const [left, top] = [Math.round(box.left), Math.round(box.top)];
      const [w, h] = [Math.round(box.right) - left, Math.round(box.bottom) - top];
      const data = sheet.getContext('2d')!.getImageData(left, top, w, h).data;
      let inked = 0;
      for (let i = 0; i < data.length; i += 4) {
        if ([0, 1, 2].every((c) => Math.abs(data[i + c] - ink[c]) <= near)) inked++;
      }
      return { inked, others: w * h - inked };
    },
    { box, ink, near },
  );
}

/** The colour of one pixel of the sheet, at a point given as fractions of a panel's width and of the sheet's height. */
function pixelAt(page: Page, panel: Panel, x: number, y: number) {
  return page.evaluate(
    ({ panel, x, y }) => {
      const { sheet } = window as unknown as { sheet: HTMLCanvasElement };
      const at = panel.left + (panel.right - panel.left) * x;
      const data = sheet
        .getContext('2d')!
        .getImageData(Math.floor(sheet.width * at), Math.floor(sheet.height * y), 1, 1).data;
      return [data[0], data[1], data[2]];
    },
    { panel, x, y },
  );
}

/**
 * Where the name's ink falls in a panel: how many pixels are exactly `ink` in each quarter
 * of the box around all of them, and in each half of the panel's height.
 */
function inkOf(page: Page, panel: Panel, ink: number[]) {
  return page.evaluate(
    ({ panel, ink }) => {
      const { sheet } = window as unknown as { sheet: HTMLCanvasElement };
      const left = Math.ceil(sheet.width * panel.left);
      const w = Math.floor(sheet.width * panel.right) - left;
      const h = sheet.height;
      const data = sheet.getContext('2d')!.getImageData(left, 0, w, h).data;
      const inked: [number, number][] = [];
      for (let i = 0; i < data.length; i += 4) {
        if (data[i] === ink[0] && data[i + 1] === ink[1] && data[i + 2] === ink[2]) {
          inked.push([(i / 4) % w, Math.floor(i / 4 / w)]);
        }
      }
      const xs = inked.map(([x]) => x);
      const ys = inked.map(([, y]) => y);
      const midX = (Math.min(...xs) + Math.max(...xs)) / 2;
      const midY = (Math.min(...ys) + Math.max(...ys)) / 2;
      const found = { topLeft: 0, topRight: 0, bottomLeft: 0, bottomRight: 0, upperHalf: 0, lowerHalf: 0 };
      for (const [x, y] of inked) {
        found[`${y < midY ? 'top' : 'bottom'}${x < midX ? 'Left' : 'Right'}`]++;
        found[y < h / 2 ? 'upperHalf' : 'lowerHalf']++;
      }
      return found;
    },
    { panel, ink },
  );
}

test('the Back cover and both Spines are one sheet in the brand colour, with night Spines', async ({ page }) => {
  await compose(page, 'Fanship', '#385b8f');

  for (const [x, y] of [
    [0.02, 0.02],
    [0.5, 0.4],
    [0.98, 0.02],
  ]) {
    expect(await pixelAt(page, BACK_COVER, x, y)).toEqual(FANSHIP);
  }
  for (const spine of [RIGHT_SPINE, LEFT_SPINE]) {
    for (const y of [0.01, 0.99]) expect(await pixelAt(page, spine, 0.5, y)).toEqual(NIGHT);
  }
});

// The orientation of the type is read off a capital L: a stem down its left side and a foot
// along its bottom, so the quarter of it that holds no ink says which way it has been turned.

test('the name on each Spine reads top to bottom, seen from outside the Case', async ({ page }) => {
  await compose(page, 'L', '#385b8f');

  // Each Spine faces out sideways with its strip of the sheet upright, so on the sheet both
  // read downwards: the L lies on its right side, stem along the top and foot down the left.
  for (const spine of [RIGHT_SPINE, LEFT_SPINE]) {
    const ink = await inkOf(page, spine, PAPER);
    expect(ink.topLeft).toBeGreaterThan(20);
    expect(ink.topRight).toBeGreaterThan(20);
    expect(ink.bottomLeft).toBeGreaterThan(20);
    expect(ink.bottomRight).toBe(0);
  }
});

test('each Spine starts its name at the top', async ({ page }) => {
  await compose(page, 'Fanship', '#385b8f');
  // The name is far shorter than the Spine: all of it is in the upper half, none in the lower.
  for (const spine of [RIGHT_SPINE, LEFT_SPINE]) {
    const ink = await inkOf(page, spine, PAPER);
    expect(ink.upperHalf).toBeGreaterThan(200);
    expect(ink.lowerHalf).toBe(0);
  }
});

test('the Back cover carries its Tagline the right way round, seen from behind the Case', async ({ page }) => {
  await compose(page, 'L', '#385b8f');
  expect(await page.evaluate(() => document.fonts.check('400 32px Audiowide'))).toBe(true);

  // Upright and not mirrored: the stem on the left, the foot along the bottom.
  const ink = await inkOf(page, BACK_COVER, PAPER);
  expect(ink.topLeft).toBeGreaterThan(20);
  expect(ink.bottomLeft).toBeGreaterThan(20);
  expect(ink.bottomRight).toBeGreaterThan(20);
  expect(ink.topRight).toBe(0);
});

test('the Back cover reads from top to bottom: Tagline, Screenshots, Feature list, Requirements strip, Credits line', async ({
  page,
}) => {
  const layout = await composeWhole(page, WHOLE);
  const { backCover: panel, tagline, screenshots, features, requirementsStrip: strip, credits } = layout;

  expect(screenshots).toHaveLength(2);
  const rows = [tagline, screenshots[0], strip!, credits!];
  for (const [i, row] of rows.entries()) {
    expect(row.bottom).toBeGreaterThan(row.top);
    if (i > 0) expect(row.top).toBeGreaterThanOrEqual(rows[i - 1].bottom);
  }
  // The Feature list is beside the Screenshots, between the Tagline and the strip.
  expect(features!.top).toBeGreaterThanOrEqual(tagline.bottom);
  expect(features!.bottom).toBeLessThanOrEqual(strip!.top);
  expect(features!.left).toBeGreaterThanOrEqual(screenshots[1].right);
  // Everything is on the Back cover, none of it on a Spine.
  expect(panel.left / 1384).toBeCloseTo(SPINE, 2);
  for (const box of [tagline, ...screenshots, features!, strip!, ...layout.requirements, credits!]) {
    expect(box.left).toBeGreaterThanOrEqual(panel.left);
    expect(box.right).toBeLessThanOrEqual(panel.right);
    expect(box.bottom).toBeLessThanOrEqual(panel.bottom);
  }
});

test('each Screenshot is printed in a square frame, in its own colours', async ({ page }) => {
  const { screenshots } = await composeWhole(page, WHOLE);
  for (const [i, ink] of [
    [255, 0, 0],
    [0, 255, 0],
  ].entries()) {
    const frame = screenshots[i];
    expect(frame.right - frame.left).toBe(frame.bottom - frame.top);
    expect((await count(page, frame, ink)).others).toBe(0);
  }
  expect(screenshots[1].left).toBeGreaterThan(screenshots[0].right);
});

test('a Screenshot is a real screen, enlarged smoothly and not in square pixels', async ({ page }) => {
  // Two pixels, red and blue: enlarged to the frame, a smooth picture passes through the colours between.
  const twoPixels = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="2" height="2" shape-rendering="crispEdges"><rect width="1" height="2" fill="#ff0000"/><rect x="1" width="1" height="2" fill="#0000ff"/></svg>')}`;
  const bitmap = await page.goto('/').then(() =>
    page.evaluate(async (svg) => {
      // As a bitmap of two pixels, so that it is the enlarging that is read and not the SVG's own drawing.
      const image = new Image();
      image.src = svg;
      await image.decode();
      const small = document.createElement('canvas');
      small.width = small.height = 2;
      small.getContext('2d')!.drawImage(image, 0, 0);
      return small.toDataURL();
    }, twoPixels),
  );
  const { screenshots } = await composeWhole(page, { ...WHOLE, screenshots: [bitmap] });
  const frame = screenshots[0];
  const red = (await count(page, frame, [255, 0, 0])).inked;
  const blue = (await count(page, frame, [0, 0, 255])).inked;
  const area = (frame.right - frame.left) * (frame.bottom - frame.top);
  expect(red + blue).toBeLessThan(area * 0.9);
});

test('without Screenshots the Back cover closes up: no frames, and the Feature list takes the width', async ({ page }) => {
  const withThem = await composeWhole(page, WHOLE);
  const without = await composeWhole(page, { ...WHOLE, screenshots: [] });

  expect(without.screenshots).toEqual([]);
  expect(without.features!.left).toBe(without.tagline.left);
  expect(without.features!.left).toBeLessThan(withThem.features!.left);
  // Where the first frame was is the brand colour again.
  const frame = withThem.screenshots[0];
  expect((await count(page, { ...frame, left: frame.right - 20, top: frame.bottom - 20 }, FANSHIP)).others).toBe(0);
});

test('the Requirements strip is night, its icons in paper whatever their own colours', async ({ page }) => {
  const { requirementsStrip: strip, requirements, backCover: panel } = await composeWhole(page, WHOLE);

  expect(strip!.left).toBe(panel.left);
  expect(strip!.right).toBe(panel.right);
  expect(requirements).toHaveLength(2);
  // The icon was magenta: it is printed whole in paper. A technology with no icon has its name.
  expect((await count(page, requirements[0], PAPER)).inked).toBeGreaterThan(400);
  expect((await count(page, requirements[1], PAPER)).inked).toBeGreaterThan(100);
  // Nothing in the strip has a hue: every pixel is between night and paper.
  const hued = await page.evaluate((strip) => {
    const { sheet } = window as unknown as { sheet: HTMLCanvasElement };
    const data = sheet
      .getContext('2d')!
      .getImageData(strip.left, strip.top, strip.right - strip.left, strip.bottom - strip.top).data;
    let hued = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (Math.max(data[i], data[i + 1], data[i + 2]) - Math.min(data[i], data[i + 1], data[i + 2]) > 12) hued++;
    }
    return hued;
  }, strip!);
  expect(hued).toBe(0);
});

test('the Tagline is in the display typeface, in the ink that reads on the brand colour', async ({ page }) => {
  const { tagline } = await composeWhole(page, WHOLE);
  // Fanship's blue is dark: paper. A light brand colour takes night.
  expect((await count(page, tagline, PAPER)).inked).toBeGreaterThan(2000);
  const light = await composeWhole(page, { ...WHOLE, colours: ['#59fe4d'] });
  expect((await count(page, light.tagline, NIGHT)).inked).toBeGreaterThan(2000);
  expect((await count(page, light.tagline, PAPER)).inked).toBe(0);
});

test("each of the six projects' Back covers fits: its Feature list and its stack overlap nothing", async ({ page }) => {
  await page.goto('/');
  const all: Parts[] = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLCanvasElement>('canvas[data-cover]')].map((cover) =>
      JSON.parse(cover.dataset.parts!),
    ),
  );
  expect(all).toHaveLength(6);

  for (const parts of all) {
    // With two Screenshots too, as every Case is to have: the narrowest the Feature list gets.
    const layout = await composeWhole(page, { ...parts, screenshots: WHOLE.screenshots });
    const { backCover: panel, tagline, features, requirementsStrip: strip, requirements, credits } = layout;
    expect(parts.features.length, parts.name).toBeGreaterThan(0);
    expect(features!.top, parts.name).toBeGreaterThanOrEqual(tagline.bottom);
    expect(features!.bottom, parts.name).toBeLessThanOrEqual(strip!.top);
    expect(features!.right, parts.name).toBeLessThanOrEqual(panel.right);
    // One requirement per technology, side by side inside the strip.
    expect(requirements, parts.name).toHaveLength(parts.stack.length);
    for (const [i, box] of requirements.entries()) {
      expect(box.left, parts.name).toBeGreaterThanOrEqual(i ? requirements[i - 1].right : strip!.left);
      expect(box.right, parts.name).toBeLessThanOrEqual(strip!.right);
      expect(box.top, parts.name).toBeGreaterThanOrEqual(strip!.top);
      expect(box.bottom, parts.name).toBeLessThanOrEqual(strip!.bottom);
    }
    expect(credits!.top, parts.name).toBeGreaterThanOrEqual(strip!.bottom);
    expect(credits!.right, parts.name).toBeLessThanOrEqual(panel.right);
  }
});

test('a Tagline of two sentences breaks between them, and one sentence where its type is largest', async ({ page }) => {
  await page.goto('/');
  const linesOf = (text: string) =>
    page.evaluate(async (text) => {
      const { fitDisplay } = await import(/* @vite-ignore */ `${location.origin}/src/scripts/cover.ts`);
      const ctx = document.createElement('canvas').getContext('2d')!;
      return fitDisplay(ctx, text, { width: 1066, height: 260 }, (size: number) => `400 ${size}px Audiowide`).lines;
    }, text);

  expect(await linesOf('Every round, live. Every fan, in.')).toEqual(['Every round, live.', 'Every fan, in.']);
  expect(await linesOf('Pick your eleven. Rule the league.')).toEqual(['Pick your eleven.', 'Rule the league.']);
  expect(await linesOf('Every process, running like clockwork.')).toEqual(['Every process,', 'running like clockwork.']);
});

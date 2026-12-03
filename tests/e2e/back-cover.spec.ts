import { expect, test, type Page } from '@playwright/test';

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

/** Composes a project's sheet in the page, as Journey does for the Cascade, and keeps it for the reads below. */
async function compose(page: Page, name: string, colour: string) {
  await page.goto('/');
  await page.evaluate(
    async ({ name, colour }) => {
      // The development server gives the module as the page itself loads it.
      const { composeBackCover } = await import(/* @vite-ignore */ `${location.origin}/src/scripts/back-cover.ts`);
      const sheet = document.createElement('canvas');
      await composeBackCover(sheet, { name, colours: [colour] });
      (window as unknown as { sheet: HTMLCanvasElement }).sheet = sheet;
    },
    { name, colour },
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

test('the Back cover carries the name the right way round, seen from behind the Case', async ({ page }) => {
  await compose(page, 'L', '#385b8f');
  expect(await page.evaluate(() => document.fonts.check('400 32px Audiowide'))).toBe(true);

  // Upright and not mirrored: the stem on the left, the foot along the bottom.
  const ink = await inkOf(page, BACK_COVER, PAPER);
  expect(ink.topLeft).toBeGreaterThan(20);
  expect(ink.bottomLeft).toBeGreaterThan(20);
  expect(ink.bottomRight).toBeGreaterThan(20);
  expect(ink.topRight).toBe(0);
});

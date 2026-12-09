import { expect, test, type Page } from './opened';

// The Disc stickers of one Disc, composed on a canvas laid over the Disc face. These read the
// composed image itself; how the Held Case shows it is in held-case.spec.ts.

// The design system's colours. The literals are the design system's, not read from the page.
const PAPER = [238, 241, 233];
const NIGHT = [1, 3, 0];
const TENNIS_BALL = [215, 237, 49];
const ULTRAMARINE = [9, 16, 236];
// Fanship's third-party brand colour.
const FANSHIP = [56, 91, 143];
// The Disc face on the image, as fractions of its width from its centre: the Clear ring ends
// at 0.1625 and the silver rim begins at 0.495.
const CLEAR_RING = 0.1625;
const RIM = 0.495;

interface Composed {
  /** How many pixels are opaque, and how many partly so, outside the Disc face. */
  offTheFace: number;
  /** How many separate opaque pieces the image holds. */
  pieces: number;
  /** How many opaque pixels are exactly each colour asked for. */
  counts: number[];
}

/** Composes the Disc stickers for these ideas and colours, in the page, and reads the image back. */
function compose(page: Page, ideas: string[], colours: string[], look: number[][], seed = 1): Promise<Composed> {
  return page.evaluate(
    async ({ ideas, colours, look, clearRing, rim, seed }) => {
      // The dev server serves the page's modules by their path.
      const address = '/src/scripts/disc-stickers.ts';
      const { composeDiscStickers } = await import(/* @vite-ignore */ address);
      const canvas = document.createElement('canvas');
      await composeDiscStickers(canvas, { ideas, colours, seed });
      const { width, height } = canvas;
      const data = canvas.getContext('2d')!.getImageData(0, 0, width, height).data;
      let offTheFace = 0;
      const counts = look.map(() => 0);
      // Opaque pixels, for counting pieces: 1 where opaque, 0 elsewhere.
      const solid = new Uint8Array(width * height);
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const i = (y * width + x) * 4;
          const alpha = data[i + 3];
          const r = Math.hypot((x + 0.5) / width - 0.5, (y + 0.5) / height - 0.5);
          if (alpha > 0 && (r < clearRing || r > rim)) offTheFace++;
          if (alpha < 255) continue;
          solid[y * width + x] = 1;
          look.forEach(([cr, cg, cb], k) => {
            if (data[i] === cr && data[i + 1] === cg && data[i + 2] === cb) counts[k]++;
          });
        }
      }
      // Pieces: groups of opaque pixels that touch, side by side. Specks of a few pixels at an
      // edge are not pieces.
      let pieces = 0;
      const stack: number[] = [];
      for (let start = 0; start < solid.length; start++) {
        if (solid[start] !== 1) continue;
        let size = 0;
        solid[start] = 2;
        stack.push(start);
        while (stack.length) {
          const at = stack.pop()!;
          size++;
          const x = at % width;
          for (const next of [at - 1, at + 1, at - width, at + width]) {
            if (next < 0 || next >= solid.length || solid[next] !== 1) continue;
            if (Math.abs((next % width) - x) > 1) continue;
            solid[next] = 2;
            stack.push(next);
          }
        }
        if (size > 100) pieces++;
      }
      return { offTheFace, pieces, counts };
    },
    { ideas, colours, look, clearRing: CLEAR_RING, rim: RIM, seed },
  );
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('a Disc carries one Disc sticker per idea, all on the Disc face', async ({ page }) => {
  for (const ideas of [
    ['Real-time game events', 'Custom game UI', 'Lead Engineer'],
    ['Payments & subscriptions'],
  ]) {
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      const composed = await compose(page, ideas, ['#385b8f'], [], seed);
      expect(composed.pieces, `seed ${seed}`).toBe(ideas.length);
      expect(composed.offTheFace, `seed ${seed}`).toBe(0);
    }
  }
});

test('a Disc sticker is paper, inked in the brand colour and night, with no tennis ball or ultramarine', async ({ page }) => {
  const { counts } = await compose(
    page,
    ['Real-time game events', 'Custom game UI', 'Lead Engineer'],
    ['#385b8f'],
    [PAPER, FANSHIP, NIGHT, TENNIS_BALL, ULTRAMARINE],
  );
  const [paper, brand, night, tennisBall, ultramarine] = counts;
  expect(paper).toBeGreaterThan(0);
  expect(brand).toBeGreaterThan(0);
  expect(night).toBeGreaterThan(0);
  expect(tennisBall).toBe(0);
  expect(ultramarine).toBe(0);
});

test('a project with two brand colours inks its Disc stickers in both', async ({ page }) => {
  const { counts } = await compose(page, ['Code quality'], ['#ff4942', '#14f5bf'], [[255, 73, 66], [20, 245, 191]]);
  expect(counts[0]).toBeGreaterThan(0);
  expect(counts[1]).toBeGreaterThan(0);
});

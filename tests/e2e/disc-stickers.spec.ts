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

test('a Disc carries one Disc sticker per idea and ornaments up to five, all on the Disc face', async ({ page }) => {
  for (const [ideas, pieces] of [
    [['Real-time game events', 'Custom game UI', 'Lead Engineer'], 5],
    // One idea and the three ornaments: no ornament is used twice.
    [['Payments & subscriptions'], 4],
  ] as const) {
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      const composed = await compose(page, [...ideas], ['#385b8f'], [], seed);
      expect(composed.pieces, `seed ${seed}`).toBe(pieces);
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

import { WORD_TEMPLATES as TEMPLATES } from '../../src/scripts/disc-sticker-templates';

// Every idea of the six projects, plus a long single word and four words of 24 characters.
const IDEAS = [
  'Real-time game events', 'Custom game UI', 'Lead Engineer', 'Code quality', 'International team',
  'Customer centric', 'Squad Lead', 'Tech startup', 'Payments & subscriptions', '+200K users',
  'Angular to Next.js', 'Worldwide audience', 'Design system', 'Agile team', 'New products',
  'First steps', 'Architecture design', 'Fullstack', 'Internationalisation', 'Mobile apps for Europe', 'Apps for fans everywhere',
];
// The words' size on the 1024 px image, at the least. On desktop, with the Case open beside the
// Details card, the Disc is about 330 px across: this is about 8 px there. The six projects' ideas
// all come out at 28 or more; only one long word, which cannot be broken, comes near this.
const READABLE = 24;

/** Composes one Disc sticker alone for each idea, in the page, and reads back its words and its colours. */
function composeEach(page: Page, template: string, ideas: string[], colours: string[], look: number[][]) {
  return page.evaluate(
    async ({ template, ideas, colours, look }) => {
      const address = '/src/scripts/disc-stickers.ts';
      const { composeDiscSticker } = await import(/* @vite-ignore */ address);
      const composed = [];
      for (const idea of ideas) {
        const canvas = document.createElement('canvas');
        const words = await composeDiscSticker(canvas, template, idea, colours);
        const data = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data;
        const counts = look.map(() => 0);
        for (let i = 0; i < data.length; i += 4) {
          if (data[i + 3] < 255) continue;
          look.forEach(([r, g, b], k) => {
            if (data[i] === r && data[i + 1] === g && data[i + 2] === b) counts[k]++;
          });
        }
        composed.push({ idea, words: words as { size: number; lines: string[] }, counts });
      }
      return composed;
    },
    { template, ideas, colours, look },
  );
}

for (const template of TEMPLATES) {
  test(`${template}: any idea of up to four words and 24 characters reads on one line or two`, async ({ page }) => {
    for (const { idea, words } of await composeEach(page, template, IDEAS, ['#385b8f'], [])) {
      expect(words.lines.length, idea).toBeLessThanOrEqual(2);
      expect(words.lines.join(' '), idea).toBe(idea);
      expect(words.size, idea).toBeGreaterThanOrEqual(READABLE);
    }
  });

  test(`${template}: paper, inked in the brand colour and night, with no tennis ball or ultramarine`, async ({ page }) => {
    for (const [colour, rgb] of [["#385b8f", FANSHIP], ["#59fe4d", [89, 254, 77]]] as [string, number[]][]) {
      const [{ counts }] = await composeEach(page, template, ['Custom game UI'], [colour], [PAPER, rgb, NIGHT, TENNIS_BALL, ULTRAMARINE]);
      const [paper, brand, night, tennisBall, ultramarine] = counts;
      expect(paper, colour).toBeGreaterThan(0);
      expect(brand, colour).toBeGreaterThan(0);
      expect(night, colour).toBeGreaterThan(0);
      expect(tennisBall, colour).toBe(0);
      expect(ultramarine, colour).toBe(0);
    }
  });
}

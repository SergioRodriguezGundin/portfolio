import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';
import { expect, test } from '@playwright/test';
import { dither, token } from '../../scripts/dither/dither.ts';

// The three-ink dither turns a picture into a Cover illustration or a Screenshot. It runs in Node,
// not in a page, so these tests open no page.

const NIGHT = token('night');
const PAPER = token('paper');
const CELONIS = '#59fe4d';
const DIXPER = '#14f5bf';
const LA_LIGA = '#ff4942';

const hex = (r: number, g: number, b: number) =>
  `#${[r, g, b].map((c) => c.toString(16).padStart(2, '0')).join('')}`;

/** A picture made in memory: a horizontal grey ramp from black to white, or one flat colour. */
async function picture(dir: string, name: string, width: number, height: number, fill?: string) {
  const path = join(dir, name);
  if (fill) {
    await sharp({ create: { width, height, channels: 3, background: fill } }).png().toFile(path);
  } else {
    const pixels = Buffer.alloc(width * height * 3);
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++) pixels.fill(Math.round((x / (width - 1)) * 255), (y * width + x) * 3, (y * width + x) * 3 + 3);
    await sharp(pixels, { raw: { width, height, channels: 3 } }).png().toFile(path);
  }
  return path;
}

/** The output's pixels, as hex colours row by row. */
async function read(path: string) {
  const { data, info } = await sharp(path).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const colours: string[] = [];
  for (let i = 0; i < data.length; i += 3) colours.push(hex(data[i], data[i + 1], data[i + 2]));
  return { colours, width: info.width, height: info.height };
}

const dir = () => mkdtempSync(join(tmpdir(), 'dither-'));

test.describe('The three-ink dither', () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== 'desktop', 'Runs in Node: once is enough'));

  test('writes a picture in exactly the brand colour, night and paper', async () => {
    const d = dir();
    const out = join(d, 'out.png');
    await dither({ source: await picture(d, 'ramp.png', 400, 300), colour: LA_LIGA, out, size: [100, 80], factor: 2 });

    const { colours } = await read(out);
    expect(new Set(colours)).toEqual(new Set([LA_LIGA, NIGHT, PAPER]));
  });

  test('black comes out night, white paper, and the brand colour itself comes out the brand colour', async () => {
    const d = dir();
    for (const [fill, ink] of [['#000000', NIGHT], ['#ffffff', PAPER], [CELONIS, CELONIS]]) {
      const out = join(d, `${ink.slice(1)}.png`);
      await dither({ source: await picture(d, `${fill.slice(1)}.png`, 50, 50, fill), colour: CELONIS, out, size: [20, 20], factor: 1 });
      expect(new Set((await read(out)).colours)).toEqual(new Set([ink]));
    }
  });

  for (const [name, brand] of [['Celonis', CELONIS], ['Dixper', DIXPER]]) {
    test(`with ${name}'s light brand colour, a dark grey mixes night and the brand colour, never paper`, async () => {
      const d = dir();
      const out = join(d, 'out.png');
      await dither({ source: await picture(d, 'grey.png', 60, 60, '#404040'), colour: brand, out, size: [60, 60], factor: 1 });

      const { colours } = await read(out);
      expect(new Set(colours)).toEqual(new Set([NIGHT, brand]));
      // #404040 has a lightness of 27, Celonis and Dixper about 89 and 88, night 1: night carries most of it.
      const share = colours.filter((c) => c === brand).length / colours.length;
      expect(share).toBeGreaterThan(0.15);
      expect(share).toBeLessThan(0.45);
    });

    test(`with ${name}'s light brand colour, a light grey mixes the brand colour and paper, never night`, async () => {
      const d = dir();
      const out = join(d, 'out.png');
      await dither({ source: await picture(d, 'light.png', 60, 60, '#e9ebe8'), colour: brand, out, size: [60, 60], factor: 1 });
      expect(new Set((await read(out)).colours)).toEqual(new Set([brand, PAPER]));
    });
  }

  test('the transparent parts of a picture come out paper, the ground it is printed on', async () => {
    const d = dir();
    const source = join(d, 'clear.png');
    await sharp({ create: { width: 40, height: 40, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).png().toFile(source);
    const out = join(d, 'out.png');
    await dither({ source, colour: LA_LIGA, out, size: [40, 40], factor: 1 });
    expect(new Set((await read(out)).colours)).toEqual(new Set([PAPER]));
  });

  test('dithers at the small size and enlarges it by the factor, nearest-neighbour', async () => {
    const d = dir();
    const out = join(d, 'out.png');
    await dither({ source: await picture(d, 'ramp.png', 500, 512), colour: LA_LIGA, out, size: [25, 16], factor: 4 });

    const { colours, width, height } = await read(out);
    expect([width, height]).toEqual([100, 64]);
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++)
        expect(colours[y * width + x]).toBe(colours[(y - (y % 4)) * width + (x - (x % 4))]);
  });

  test('the same input gives the same file, byte for byte', async () => {
    const d = dir();
    const source = await picture(d, 'ramp.png', 300, 300);
    const options = { source, colour: LA_LIGA, size: [50, 50] as [number, number], factor: 4 };
    await dither({ ...options, out: join(d, 'a.png') });
    await dither({ ...options, out: join(d, 'b.png') });
    expect(readFileSync(join(d, 'a.png')).equals(readFileSync(join(d, 'b.png')))).toBe(true);
  });
});

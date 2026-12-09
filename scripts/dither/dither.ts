import { readFileSync, writeFileSync } from 'node:fs';
import { crc32, deflateSync } from 'node:zlib';
import sharp from 'sharp';

// The three-ink dither: turns any picture into a Cover illustration or a Screenshot.

/** What the three-ink dither is asked to do: which picture, in which brand colour, at which size. */
export interface DitherOptions {
  /** The source picture: any format sharp reads. Transparent parts are paper, the ground it is printed on. */
  source: string;
  /** The project's third-party brand colour, as `#rrggbb`. */
  colour: string;
  /** Where the PNG is written. */
  out: string;
  /** The small size the picture is dithered at, width and height. */
  size: [number, number];
  /** How many times the small picture is enlarged. */
  factor: number;
}

type Rgb = [number, number, number];

const TOKENS = new URL('../../docs/design-system/tokens.json', import.meta.url);

/** The design system's colour tokens, read from its tokens file. */
function tokens(): { name: string; value: string }[] {
  return (JSON.parse(readFileSync(TOKENS, 'utf8')) as { color: { tokens: { name: string; value: string }[] } }).color.tokens;
}

/** A colour token's value, as `#rrggbb`. */
export function token(name: string, from = tokens()): string {
  const found = from.find((t) => t.name === name);
  if (!found) throw new Error(`No colour token "${name}" in docs/design-system/tokens.json`);
  return found.value;
}

function rgb(hex: string): Rgb {
  const match = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!match) throw new Error(`Not a #rrggbb colour: ${hex}`);
  const n = parseInt(match[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/**
 * CIE L*, 0 to 100: how light a colour looks. Atkinson works on it rather than on linear light,
 * where it would crush every shadow to night: it diffuses only three quarters of the error.
 */
function lightness([r, g, b]: Rgb): number {
  const linear = (c: number) => {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  const y = 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
  return y > 216 / 24389 ? 116 * Math.cbrt(y) - 16 : (24389 / 27) * y;
}

/**
 * The neighbours Atkinson hands a pixel's error to, as steps across and down: the next two pixels
 * on its row, the three touching it on the row below, and the one straight below that. Each gets
 * an eighth, so a quarter of the error is let go.
 */
const ATKINSON: [number, number][] = [
  [1, 0],
  [2, 0],
  [-1, 1],
  [0, 1],
  [1, 1],
  [0, 2],
];

/** Dithers lightness values over tones sorted from dark to light, giving each pixel its tone's index. */
function atkinson(values: Float64Array, width: number, height: number, tones: number[]): Uint8Array {
  const indices = new Uint8Array(values.length);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      const value = values[i];
      let nearest = 0;
      for (let t = 1; t < tones.length; t++) if (Math.abs(tones[t] - value) < Math.abs(tones[nearest] - value)) nearest = t;
      indices[i] = nearest;
      const share = (value - tones[nearest]) / 8;
      for (const [dx, dy] of ATKINSON) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx >= 0 && nx < width && ny < height) values[ny * width + nx] += share;
      }
    }
  }
  return indices;
}

/** An 8-bit indexed PNG, written by hand so the same pixels always give the same bytes. */
function png(indices: Uint8Array, width: number, height: number, palette: Rgb[]): Buffer {
  const chunk = (type: string, data: Buffer) => {
    const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
    const length = Buffer.alloc(4);
    length.writeUInt32BE(data.length);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(body));
    return Buffer.concat([length, body, crc]);
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8; // bit depth
  header[9] = 3; // colour type: indexed
  const rows = Buffer.alloc((width + 1) * height);
  for (let y = 0; y < height; y++) rows.set(indices.subarray(y * width, (y + 1) * width), y * (width + 1) + 1);
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header),
    chunk('PLTE', Buffer.from(palette.flat())),
    chunk('IDAT', deflateSync(rows, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

/**
 * Dithers the source picture in three inks and writes it as a PNG. The picture is cropped to fill
 * the small size, centred, dithered there with Atkinson over night, the brand colour and paper
 * ordered by lightness, then enlarged by the factor, nearest-neighbour, so each pixel of the small
 * picture is a square of ink.
 */
export async function dither({ source, colour, out, size: [width, height], factor }: DitherOptions): Promise<void> {
  if (![width, height, factor].every((n) => Number.isInteger(n) && n > 0)) {
    throw new Error(`The size and the factor must be whole numbers above zero: ${width} x ${height}, x${factor}`);
  }
  const all = tokens();
  const paper = token('paper', all);
  const inks = [rgb(token('night', all)), rgb(colour), rgb(paper)].sort((a, b) => lightness(a) - lightness(b));

  const { data } = await sharp(source)
    .flatten({ background: paper })
    .resize(width, height, { fit: 'cover' })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const values = new Float64Array(width * height);
  for (let i = 0; i < values.length; i++) values[i] = lightness([data[i * 3], data[i * 3 + 1], data[i * 3 + 2]]);

  const small = atkinson(values, width, height, inks.map(lightness));

  const [bigWidth, bigHeight] = [width * factor, height * factor];
  const big = new Uint8Array(bigWidth * bigHeight);
  for (let y = 0; y < bigHeight; y++)
    for (let x = 0; x < bigWidth; x++) big[y * bigWidth + x] = small[Math.floor(y / factor) * width + Math.floor(x / factor)];

  writeFileSync(out, png(big, bigWidth, bigHeight, inks));
}

// Disc stickers: composes the Disc stickers of one Disc into one image, laid over the Disc face.
// Each idea of the project gets a Disc sticker drawn from the Pass template, in the project's
// third-party brand colours with paper and night, placed from the project's seed. The image is
// clear wherever there is no Disc sticker; its alpha is where the vinyl is.

import { printInks } from './cover';
import { placeDiscStickers, type Point } from './disc-sticker-placement';

export interface DiscStickerParts {
  /** The project's key ideas: one Disc sticker each. */
  ideas: string[];
  /** Third-party brand colours; a project with one uses it for every ink drawn in colour. */
  colours: string[];
  /** The project's seed: where each Disc sticker sits, and at what angle, is worked out from it. */
  seed: number;
}

// The image, square, over the whole Disc: its centre is the Disc's, and its edge the Disc's edge.
// The Disc face is the band from the Clear ring, 0.1625 of the image's width from its centre, out
// to the silver rim, 0.495 from it; the Disc stickers lie wholly inside that band.
const SIZE = 1024;

// The Pass: an upright rounded rectangle, this wide for its height, its width as a fraction of
// the image's.
const PASS_ASPECT = 0.78;
const PASS_WIDTH = 0.28;
// The round of its corners, as a fraction of its width.
const PASS_CORNER = 0.09;

// The Disc face, as fractions of the image's width from its centre, drawn in a little from the
// Clear ring and the silver rim so the soft edge of a Disc sticker's cut stays off both.
const FACE = { inner: 0.1625 + 0.003, outer: 0.495 - 0.003 };

/**
 * The Pass's die-cut outline, centred on its middle, as fractions of the image's width. Its round
 * corners are drawn as chords pushed out to lie just outside the arcs, so the outline holds the
 * whole of what is drawn.
 */
function passOutline(): Point[] {
  const w = PASS_WIDTH;
  const h = w / PASS_ASPECT;
  const r = w * PASS_CORNER;
  const step = 15;
  const out = r / Math.cos((step / 2) * (Math.PI / 180));
  const points: Point[] = [];
  for (const [cx, cy, from] of [
    [w / 2 - r, h / 2 - r, 0],
    [-w / 2 + r, h / 2 - r, 90],
    [-w / 2 + r, -h / 2 + r, 180],
    [w / 2 - r, -h / 2 + r, 270],
  ]) {
    for (let d = 0; d <= 90; d += step) {
      const a = ((from + d) * Math.PI) / 180;
      const reach = d === 0 || d === 90 ? r : out;
      points.push([cx + Math.cos(a) * reach, cy + Math.sin(a) * reach]);
    }
  }
  return points;
}

// The words: the design system's sans, bold, set as large as the room under the header lets them.
const WORDS_WEIGHT = 700;
const LINE_HEIGHT = 1.05;
const MAX_LINES = 3;
// A project has three ideas at most, one Disc sticker each.
const MAX_IDEAS = 3;

type Context = CanvasRenderingContext2D;

/** The ways of breaking these words into lines, no more than `MAX_LINES`. */
function breaks(words: string[]): string[][] {
  if (words.length <= 1) return [words];
  const ways: string[][] = [[words.join(' ')]];
  for (let cut = 1; cut < words.length; cut++) {
    for (const rest of breaks(words.slice(cut))) {
      if (rest.length < MAX_LINES) ways.push([words.slice(0, cut).join(' '), ...rest]);
    }
  }
  return ways;
}

/** Sets the idea in `ink`, as large as it fits in the box, broken into lines where that makes it larger. */
function setWords(ctx: Context, idea: string, font: string, ink: string, box: { x: number; y: number; w: number; h: number }) {
  ctx.font = `${WORDS_WEIGHT} 100px ${font}`;
  let best = { size: 0, lines: [idea] };
  for (const lines of breaks(idea.split(/\s+/).filter(Boolean))) {
    const widest = Math.max(...lines.map((line) => ctx.measureText(line).width / 100));
    const size = Math.min(box.w / widest, box.h / (lines.length * LINE_HEIGHT));
    if (size > best.size) best = { size, lines };
  }
  ctx.fillStyle = ink;
  ctx.font = `${WORDS_WEIGHT} ${best.size}px ${font}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const lineHeight = best.size * LINE_HEIGHT;
  const top = box.y + (box.h - lineHeight * best.lines.length) / 2;
  best.lines.forEach((line, i) => ctx.fillText(line, box.x + box.w / 2, top + lineHeight * (i + 0.5)));
}

/** A four-point star, centred on (x, y), `r` from its centre to each point. */
function star(ctx: Context, x: number, y: number, r: number) {
  const waist = r * 0.28;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4 - Math.PI / 2;
    const reach = i % 2 ? waist : r;
    ctx.lineTo(x + Math.cos(angle) * reach, y + Math.sin(angle) * reach);
  }
  ctx.closePath();
  ctx.fill();
}

interface Inks {
  paper: string;
  night: string;
  /** The brand colour of the large shapes, and of the small ones. */
  main: string;
  second: string;
  font: string;
}

/**
 * Draws one Pass Disc sticker with its top-left corner at the origin, `w` wide. Its layers, top
 * to bottom: a header band, the words with a rule under them, a globe between two stars, and a
 * night footer. All of it is the design system's shapes; none of it is anyone's emblem.
 */
function drawPass(ctx: Context, idea: string, w: number, inks: Inks) {
  const h = w / PASS_ASPECT;
  const at = (x: number, y: number, bw: number, bh: number) => ({ x: x * w, y: y * h, w: bw * w, h: bh * h });

  // The vinyl, die-cut round the whole Pass.
  ctx.fillStyle = inks.paper;
  ctx.beginPath();
  ctx.roundRect(0, 0, w, h, w * PASS_CORNER);
  ctx.fill();
  // The frame: a night line just inside the cut.
  ctx.strokeStyle = inks.night;
  ctx.lineWidth = w * 0.018;
  ctx.beginPath();
  ctx.roundRect(w * 0.045, h * 0.035, w * 0.91, h * 0.93, w * 0.06);
  ctx.stroke();

  // The header band, with three paper dots on its left and two paper lines on its right.
  const header = at(0.085, 0.065, 0.83, 0.13);
  ctx.fillStyle = inks.main;
  ctx.fillRect(header.x, header.y, header.w, header.h);
  ctx.fillStyle = inks.paper;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(header.x + header.h * (0.5 + i * 0.55), header.y + header.h / 2, header.h * 0.17, 0, 2 * Math.PI);
    ctx.fill();
  }
  for (const [y, length] of [[0.35, 0.34], [0.6, 0.22]]) {
    ctx.fillRect(header.x + header.w * (0.92 - length), header.y + header.h * y, header.w * length, header.h * 0.12);
  }

  // The words, and a rule under them.
  setWords(ctx, idea, inks.font, inks.night, at(0.11, 0.22, 0.78, 0.27));
  const rule = at(0.11, 0.51, 0.78, 0.014);
  ctx.fillStyle = inks.second;
  ctx.fillRect(rule.x, rule.y, rule.w, rule.h);

  // The globe: an ellipse of meridians and parallels in night, with a star on either side.
  const globe = { x: w / 2, y: h * 0.625, rx: w * 0.2, ry: h * 0.085 };
  ctx.lineWidth = w * 0.012;
  ctx.beginPath();
  ctx.ellipse(globe.x, globe.y, globe.rx, globe.ry, 0, 0, 2 * Math.PI);
  for (const narrow of [0.55, 0.15]) {
    ctx.moveTo(globe.x + globe.rx * narrow, globe.y);
    ctx.ellipse(globe.x, globe.y, globe.rx * narrow, globe.ry, 0, 0, 2 * Math.PI);
  }
  for (const across of [-0.5, 0, 0.5]) {
    const half = globe.rx * Math.sqrt(1 - across * across);
    ctx.moveTo(globe.x - half, globe.y + globe.ry * across);
    ctx.lineTo(globe.x + half, globe.y + globe.ry * across);
  }
  ctx.stroke();
  ctx.fillStyle = inks.second;
  for (const side of [-1, 1]) star(ctx, globe.x + side * w * 0.31, globe.y, w * 0.055);

  // The footer: a night band with a paper square on its left and slanted bars in colour on its right.
  const footer = at(0.085, 0.77, 0.83, 0.12);
  ctx.fillStyle = inks.night;
  ctx.fillRect(footer.x, footer.y, footer.w, footer.h);
  ctx.fillStyle = inks.paper;
  ctx.fillRect(footer.x + footer.h * 0.3, footer.y + footer.h * 0.3, footer.h * 0.4, footer.h * 0.4);
  ctx.fillStyle = inks.main;
  for (let i = 0; i < 4; i++) {
    const x = footer.x + footer.w * (0.58 + i * 0.09);
    ctx.beginPath();
    ctx.moveTo(x, footer.y + footer.h * 0.78);
    ctx.lineTo(x + footer.w * 0.05, footer.y + footer.h * 0.22);
    ctx.lineTo(x + footer.w * 0.09, footer.y + footer.h * 0.22);
    ctx.lineTo(x + footer.w * 0.04, footer.y + footer.h * 0.78);
    ctx.fill();
  }
}

/** Draws the Disc stickers onto `canvas`. Resolves once it is complete; the page's fonts are awaited first. */
export async function composeDiscStickers(canvas: HTMLCanvasElement, parts: DiscStickerParts): Promise<void> {
  const { night, paper, sans: font } = printInks();
  await document.fonts.load(`${WORDS_WEIGHT} 100px ${font}`, parts.ideas.join(' '));
  const [main, second = main] = parts.colours;
  const inks: Inks = { paper, night, main, second, font };

  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, SIZE, SIZE);
  const w = PASS_WIDTH * SIZE;
  const h = w / PASS_ASPECT;
  const ideas = parts.ideas.slice(0, MAX_IDEAS);
  const places = placeDiscStickers(parts.seed, ideas.map(passOutline), FACE);
  ideas.forEach((idea, i) => {
    const { x, y, angle } = places[i];
    ctx.save();
    ctx.translate(SIZE / 2 + x * SIZE, SIZE / 2 + y * SIZE);
    ctx.rotate(angle);
    ctx.translate(-w / 2, -h / 2);
    drawPass(ctx, idea, w, inks);
    ctx.restore();
  });
}

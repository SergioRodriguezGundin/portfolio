// Disc stickers: composes the Disc stickers of one Disc into one image, laid over the Disc face.
// The seed picks a template for each idea of the project (Portal, Window, Pass or Banner) and adds
// small ornaments without words (a star, a bolt, an orbit) up to five Disc stickers in all; then it
// places them. Each is drawn in the project's third-party brand colours with paper and night. The
// image is clear wherever there is no Disc sticker; its alpha is where the vinyl is.

import { printInks } from './cover';
import { placeDiscStickers, type Point } from './disc-sticker-placement';
import {
  boltPoints,
  chooseDiscStickers,
  ORNAMENT_MARGIN,
  SHAPES,
  starPoints,
  type Ornament,
  type Template,
  type WordTemplate,
} from './disc-sticker-templates';

export interface DiscStickerParts {
  /** The project's key ideas: one Disc sticker each. */
  ideas: string[];
  /** Third-party brand colours; a project with one uses it for every ink drawn in colour. */
  colours: string[];
  /** The project's seed: which templates the Disc carries, and where each sits, are worked out from it. */
  seed: number;
}

/** How an idea's words were set: their size in the image's pixels, and their lines. */
export interface SetWords {
  size: number;
  lines: string[];
}

// The image, square, over the whole Disc: its centre is the Disc's, and its edge the Disc's edge.
const SIZE = 1024;

// The Disc face on the image, as fractions of its width from its centre: the Clear ring ends at
// CLEAR_RING and the silver rim begins at RIM. The Disc stickers are placed `MARGIN` in from both,
// so the soft edge of their cut stays off them.
const CLEAR_RING = 0.1625;
const RIM = 0.495;
const MARGIN = 0.003;
const FACE = { inner: CLEAR_RING + MARGIN, outer: RIM - MARGIN };

// The words: the design system's sans, bold, set as large as their room lets them, on one line or two.
const WORDS_WEIGHT = 700;
const LINE_HEIGHT = 1.05;
const MAX_LINES = 2;
// A project has three ideas at most, one Disc sticker each.
const MAX_IDEAS = 3;

type Context = CanvasRenderingContext2D;

interface Inks {
  paper: string;
  night: string;
  /** The brand colour of the large shapes, and of the small ones. */
  main: string;
  second: string;
  /** Paper or night, whichever reads better on `main`. */
  onMain: string;
  font: string;
}

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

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

/**
 * Sets the idea in `ink`, as large as it fits in the box, broken into two lines where that makes
 * it larger. Centred, or from the box's left edge.
 */
function setWords(ctx: Context, idea: string, inks: Inks, ink: string, box: Box, align: 'center' | 'left' = 'center'): SetWords {
  ctx.font = `${WORDS_WEIGHT} 100px ${inks.font}`;
  let best: SetWords = { size: 0, lines: [idea] };
  for (const lines of breaks(idea.split(/\s+/).filter(Boolean))) {
    const widest = Math.max(...lines.map((line) => ctx.measureText(line).width / 100));
    const size = Math.min(box.w / widest, box.h / (lines.length * LINE_HEIGHT));
    if (size > best.size) best = { size, lines };
  }
  ctx.fillStyle = ink;
  ctx.font = `${WORDS_WEIGHT} ${best.size}px ${inks.font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  const lineHeight = best.size * LINE_HEIGHT;
  const top = box.y + (box.h - lineHeight * best.lines.length) / 2;
  const x = align === 'center' ? box.x + box.w / 2 : box.x;
  best.lines.forEach((line, i) => ctx.fillText(line, x, top + lineHeight * (i + 0.5)));
  return best;
}

/** Fills the points, moved to (x, y), as one closed shape. */
function fillPoints(ctx: Context, points: readonly Point[], x: number, y: number) {
  ctx.beginPath();
  for (const [px, py] of points) ctx.lineTo(x + px, y + py);
  ctx.closePath();
  ctx.fill();
}

/** A four-point star, centred on (x, y), `r` from its centre to each point. */
function star(ctx: Context, x: number, y: number, r: number) {
  fillPoints(ctx, starPoints(r, 0.28), x, y);
}

function dot(ctx: Context, x: number, y: number, r: number) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, 2 * Math.PI);
  ctx.fill();
}

/**
 * Portal: a door ajar, its leaf swung out in colour, with orbits round it, a dashed path rising
 * out of it, stars and dots; the words below. Our own drawing on the lobed outline.
 */
function drawPortal(ctx: Context, idea: string, w: number, h: number, inks: Inks): SetWords {
  const X = (x: number) => x * w;
  const Y = (y: number) => y * h;

  // Orbits round the door, broken where the door stands.
  ctx.lineWidth = w * 0.012;
  ctx.strokeStyle = inks.main;
  ctx.beginPath();
  ctx.ellipse(X(0.5), Y(0.4), w * 0.36, h * 0.17, -0.22, 0.15 * Math.PI, 1.05 * Math.PI);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(X(0.5), Y(0.4), w * 0.36, h * 0.17, -0.22, 1.45 * Math.PI, 1.95 * Math.PI);
  ctx.stroke();
  ctx.strokeStyle = inks.night;
  ctx.lineWidth = w * 0.008;
  ctx.beginPath();
  ctx.ellipse(X(0.55), Y(0.34), w * 0.28, h * 0.1, 0.3, 1.1 * Math.PI, 1.9 * Math.PI);
  ctx.stroke();

  // The door's frame: night, its top corners cut off, a threshold of two steps under it.
  const [left, right, top, bottom, cut] = [X(0.22), X(0.44), Y(0.16), Y(0.6), w * 0.04];
  ctx.fillStyle = inks.paper;
  ctx.beginPath();
  ctx.moveTo(left, bottom);
  ctx.lineTo(left, top + cut);
  ctx.lineTo(left + cut, top);
  ctx.lineTo(right - cut, top);
  ctx.lineTo(right, top + cut);
  ctx.lineTo(right, bottom);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = inks.night;
  ctx.lineWidth = w * 0.02;
  ctx.lineJoin = 'round';
  ctx.stroke();
  // Stars beyond the door.
  ctx.fillStyle = inks.second;
  star(ctx, X(0.36), Y(0.28), w * 0.025);
  dot(ctx, X(0.29), Y(0.4), w * 0.008);
  dot(ctx, X(0.39), Y(0.48), w * 0.006);
  // The leaf, swung out to the left.
  ctx.fillStyle = inks.main;
  ctx.beginPath();
  ctx.moveTo(left, top + cut * 0.6);
  ctx.lineTo(X(0.13), Y(0.22));
  ctx.lineTo(X(0.13), Y(0.56));
  ctx.lineTo(left, bottom);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = w * 0.012;
  ctx.stroke();
  ctx.fillStyle = inks.night;
  ctx.fillRect(X(0.19), Y(0.605), X(0.28), h * 0.025);
  ctx.fillRect(X(0.16), Y(0.635), X(0.34), h * 0.025);

  // A dashed path rising out of the door, to an arrowhead.
  ctx.strokeStyle = inks.night;
  ctx.lineWidth = w * 0.01;
  ctx.setLineDash([w * 0.025, w * 0.018]);
  ctx.beginPath();
  ctx.moveTo(X(0.42), Y(0.5));
  ctx.quadraticCurveTo(X(0.6), Y(0.52), X(0.74), Y(0.3));
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = inks.night;
  fillPoints(ctx, [[0, -w * 0.035], [w * 0.03, w * 0.015], [-w * 0.03, w * 0.01]], X(0.76), Y(0.26));

  // Dots and stars on the orbits.
  ctx.fillStyle = inks.main;
  dot(ctx, X(0.84), Y(0.44), w * 0.02);
  dot(ctx, X(0.62), Y(0.16), w * 0.012);
  ctx.fillStyle = inks.night;
  star(ctx, X(0.66), Y(0.56), w * 0.03);
  star(ctx, X(0.82), Y(0.18), w * 0.022);

  // A short rule in colour, and the words under it.
  ctx.fillStyle = inks.main;
  ctx.fillRect(X(0.36), Y(0.68), X(0.28), h * 0.014);
  return setWords(ctx, idea, inks, inks.night, { x: X(0.08), y: Y(0.7), w: X(0.84), h: Y(0.25) });
}

/**
 * Window: a window with a title bar in colour, inside two crossed orbits with dots and stars; the
 * words inside the window, from its left edge. Our own drawing on the lobed outline.
 */
function drawWindow(ctx: Context, idea: string, w: number, h: number, inks: Inks): SetWords {
  const X = (x: number) => x * w;
  const Y = (y: number) => y * h;

  // The crossed orbits, behind the window.
  ctx.strokeStyle = inks.night;
  ctx.lineWidth = w * 0.011;
  for (const turn of [-0.3, 0.3]) {
    ctx.beginPath();
    ctx.ellipse(X(0.5), Y(0.5), w * 0.48, h * 0.26, turn, 0, 2 * Math.PI);
    ctx.stroke();
  }
  ctx.fillStyle = inks.main;
  dot(ctx, X(0.1), Y(0.3), w * 0.022);
  dot(ctx, X(0.9), Y(0.72), w * 0.018);
  ctx.fillStyle = inks.night;
  star(ctx, X(0.88), Y(0.22), w * 0.03);
  star(ctx, X(0.12), Y(0.8), w * 0.026);

  // The window: paper, a thick night frame, a title bar in colour with three paper dots.
  const win = { x: X(0.12), y: Y(0.16), w: X(0.76), h: Y(0.64) };
  const radius = w * 0.03;
  ctx.fillStyle = inks.paper;
  ctx.beginPath();
  ctx.roundRect(win.x, win.y, win.w, win.h, radius);
  ctx.fill();
  const bar = h * 0.12;
  ctx.fillStyle = inks.main;
  ctx.beginPath();
  ctx.roundRect(win.x, win.y, win.w, bar, [radius, radius, 0, 0]);
  ctx.fill();
  ctx.fillStyle = inks.paper;
  for (let i = 0; i < 3; i++) dot(ctx, win.x + bar * (0.55 + i * 0.5), win.y + bar / 2, bar * 0.16);
  ctx.strokeStyle = inks.night;
  ctx.lineWidth = w * 0.018;
  ctx.beginPath();
  ctx.roundRect(win.x, win.y, win.w, win.h, radius);
  ctx.moveTo(win.x, win.y + bar);
  ctx.lineTo(win.x + win.w, win.y + bar);
  ctx.stroke();

  // A prompt in colour, and the words from the window's left edge.
  ctx.fillStyle = inks.second;
  ctx.fillRect(win.x + w * 0.035, win.y + win.h - h * 0.08, w * 0.06, h * 0.022);
  return setWords(ctx, idea, inks, inks.night, { x: win.x + w * 0.03, y: win.y + bar + h * 0.04, w: win.w - w * 0.06, h: win.h - bar - h * 0.13 }, 'left');
}

/**
 * Pass: an upright rounded rectangle. Its layers, top to bottom: a header band, the words with a
 * rule under them, a globe between two stars, and a night footer. All of it is the design
 * system's shapes; none of it is anyone's emblem.
 */
function drawPass(ctx: Context, idea: string, w: number, h: number, inks: Inks): SetWords {
  const at = (x: number, y: number, bw: number, bh: number) => ({ x: x * w, y: y * h, w: bw * w, h: bh * h });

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
  for (let i = 0; i < 3; i++) dot(ctx, header.x + header.h * (0.5 + i * 0.55), header.y + header.h / 2, header.h * 0.17);
  for (const [y, length] of [[0.35, 0.34], [0.6, 0.22]]) {
    ctx.fillRect(header.x + header.w * (0.92 - length), header.y + header.h * y, header.w * length, header.h * 0.12);
  }

  // The words, and a rule under them.
  const words = setWords(ctx, idea, inks, inks.night, at(0.08, 0.22, 0.84, 0.27));
  const rule = at(0.11, 0.51, 0.78, 0.014);
  ctx.fillStyle = inks.second;
  ctx.fillRect(rule.x, rule.y, rule.w, rule.h);

  // The globe: an ellipse of meridians and parallels in night, with a star on either side.
  const globe = { x: w / 2, y: h * 0.625, rx: w * 0.2, ry: h * 0.085 };
  ctx.strokeStyle = inks.night;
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
    fillPoints(
      ctx,
      [[x, footer.h * 0.78], [x + footer.w * 0.05, footer.h * 0.22], [x + footer.w * 0.09, footer.h * 0.22], [x + footer.w * 0.04, footer.h * 0.78]],
      0,
      footer.y,
    );
  }
  return words;
}

/**
 * Banner: a wide, slanted brush band in colour behind the words, sparks at its ends and a curved
 * underline. No hand lettering: the words are the design system's type, in paper or night,
 * whichever reads better on the band. Our own drawing on the bumpy outline.
 */
function drawBanner(ctx: Context, idea: string, w: number, h: number, inks: Inks): SetWords {
  const X = (x: number) => x * w;
  const Y = (y: number) => y * h;

  // The band, its ends ragged like a brush's.
  const band: [number, number][] = [[0.1, 0.43], [0.16, 0.4], [0.5, 0.39], [0.93, 0.36], [0.9, 0.46], [0.94, 0.55], [0.91, 0.65], [0.93, 0.74], [0.5, 0.77], [0.12, 0.8], [0.15, 0.7], [0.09, 0.62], [0.14, 0.53]];
  ctx.fillStyle = inks.main;
  fillPoints(ctx, band.map(([x, y]): Point => [X(x), Y(y)]), 0, 0);

  // The underline, curved, in night.
  ctx.strokeStyle = inks.night;
  ctx.lineWidth = h * 0.03;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(X(0.42), Y(0.86));
  ctx.quadraticCurveTo(X(0.56), Y(0.82), X(0.68), Y(0.86));
  ctx.stroke();
  ctx.lineCap = 'butt';

  // Sparks at the band's ends.
  ctx.fillStyle = inks.night;
  star(ctx, X(0.21), Y(0.25), h * 0.1);
  star(ctx, X(0.74), Y(0.88), h * 0.06);
  ctx.fillStyle = inks.second;
  star(ctx, X(0.3), Y(0.16), h * 0.055);
  star(ctx, X(0.74), Y(0.23), h * 0.12);
  ctx.strokeStyle = inks.night;
  ctx.lineWidth = h * 0.015;
  ctx.beginPath();
  for (const [x, y] of starPoints(h * 0.12, 0.28)) ctx.lineTo(X(0.74) + x, Y(0.23) + y);
  ctx.closePath();
  ctx.stroke();

  // The words, on the band, turned with its slant.
  const slant = Math.atan2(Y(0.36) - Y(0.43), X(0.93) - X(0.1)) / 2;
  ctx.save();
  ctx.translate(X(0.52), Y(0.58));
  ctx.rotate(slant);
  const words = setWords(ctx, idea, inks, inks.onMain, { x: -X(0.36), y: -Y(0.15), w: X(0.72), h: Y(0.3) });
  ctx.restore();
  return words;
}

/** The ornaments: a shape in colour and night on the paper of its die-cut. */
function drawOrnament(ctx: Context, template: Ornament, w: number, h: number, inks: Inks) {
  const [cx, cy] = [w / 2, h / 2];
  const inner = 1 - 2 * ORNAMENT_MARGIN;
  ctx.fillStyle = inks.main;
  ctx.strokeStyle = inks.night;
  ctx.lineWidth = w * 0.045;
  ctx.lineJoin = 'round';
  if (template === 'star') {
    ctx.beginPath();
    for (const [x, y] of starPoints((w / 2) * inner, 0.3)) ctx.lineTo(cx + x, cy + y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (template === 'bolt') {
    ctx.beginPath();
    for (const [x, y] of boltPoints(w * (inner - 0.08), h * inner)) ctx.lineTo(cx + x, cy + y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.strokeStyle = inks.main;
    ctx.lineWidth = h * 0.07;
    ctx.beginPath();
    ctx.ellipse(cx, cy, (w / 2) * inner * 0.9, (h / 2) * inner * 0.8, 0, 0, 2 * Math.PI);
    ctx.stroke();
    // A small star at its centre, and the dot on its way round.
    ctx.fillStyle = inks.night;
    star(ctx, cx, cy, h * 0.17);
    const a = -0.7;
    dot(ctx, cx + Math.cos(a) * (w / 2) * inner * 0.9, cy + Math.sin(a) * (h / 2) * inner * 0.8, h * 0.12);
  }
}

/** How each template with words is drawn. */
const DRAW_WITH_WORDS: Record<WordTemplate, (ctx: Context, idea: string, w: number, h: number, inks: Inks) => SetWords> = {
  portal: drawPortal,
  window: drawWindow,
  pass: drawPass,
  banner: drawBanner,
};

/**
 * Draws one Disc sticker with the top-left corner of its box at the origin, `w` by `h` pixels: its
 * vinyl cut along the template's outline, then the template's drawing, kept inside the cut.
 */
function drawDiscSticker(ctx: Context, template: Template, idea: string | undefined, w: number, h: number, inks: Inks): SetWords | undefined {
  const { outline, w: shapeW } = SHAPES[template];
  const scale = w / shapeW;
  ctx.save();
  ctx.fillStyle = inks.paper;
  fillPoints(
    ctx,
    outline.map(([x, y]): Point => [x * scale, y * scale]),
    w / 2,
    h / 2,
  );
  ctx.clip();
  let words: SetWords | undefined;
  if (template in DRAW_WITH_WORDS) words = DRAW_WITH_WORDS[template as WordTemplate](ctx, idea ?? '', w, h, inks);
  else drawOrnament(ctx, template as Ornament, w, h, inks);
  ctx.restore();
  return words;
}

/** How light a colour is, as the WCAG's relative luminance. */
function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** The inks of one project's Disc stickers, its fonts awaited. */
async function inksFor(ctx: Context, colours: string[], words: string): Promise<Inks> {
  const { night, paper, sans: font } = printInks();
  await document.fonts.load(`${WORDS_WEIGHT} 100px ${font}`, words);
  const [main, second = main] = colours;
  // The canvas writes any colour back as #rrggbb.
  const hex = (colour: string) => {
    ctx.fillStyle = colour;
    return String(ctx.fillStyle);
  };
  const contrast = (a: string, b: string) => {
    const [l1, l2] = [luminance(hex(a)), luminance(hex(b))].sort((x, y) => y - x);
    return (l1 + 0.05) / (l2 + 0.05);
  };
  const onMain = contrast(paper, main) > contrast(night, main) ? paper : night;
  return { paper, night, main, second, onMain, font };
}

/**
 * Draws the Disc stickers onto `canvas`. Resolves, once it is complete, with the template of each
 * and how its words were set; the page's fonts are awaited first.
 */
export async function composeDiscStickers(
  canvas: HTMLCanvasElement,
  parts: DiscStickerParts,
): Promise<{ template: Template; words?: SetWords }[]> {
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, SIZE, SIZE);
  const ideas = parts.ideas.slice(0, MAX_IDEAS);
  const inks = await inksFor(ctx, parts.colours, ideas.join(' '));

  const { words, ornaments } = chooseDiscStickers(parts.seed, ideas.length);
  const templates: Template[] = [...words, ...ornaments];
  const places = placeDiscStickers(parts.seed, templates.map((template) => SHAPES[template].outline), FACE);
  return templates.map((template, i) => {
    const { w, h } = SHAPES[template];
    const { x, y, angle } = places[i];
    ctx.save();
    ctx.translate(SIZE / 2 + x * SIZE, SIZE / 2 + y * SIZE);
    ctx.rotate(angle);
    ctx.translate((-w * SIZE) / 2, (-h * SIZE) / 2);
    const setIdea = drawDiscSticker(ctx, template, ideas[i], w * SIZE, h * SIZE, inks);
    ctx.restore();
    return { template, words: setIdea };
  });
}

/**
 * Draws one Disc sticker alone onto `canvas`, upright and at the size it has on the Disc image.
 * Resolves with how its words were set, if it has any.
 */
export async function composeDiscSticker(
  canvas: HTMLCanvasElement,
  template: Template,
  idea: string | undefined,
  colours: string[],
): Promise<SetWords | undefined> {
  const { w, h } = SHAPES[template];
  canvas.width = Math.ceil(w * SIZE);
  canvas.height = Math.ceil(h * SIZE);
  const ctx = canvas.getContext('2d')!;
  const inks = await inksFor(ctx, colours, idea ?? '');
  return drawDiscSticker(ctx, template, idea, w * SIZE, h * SIZE, inks);
}

// Disc sticker templates: their die-cut outlines and sizes, and which ones a Disc carries, worked
// out from the project's seed. No drawing here: this is what the placement and the drawing share,
// and it runs without a page.

import { seededStream, type Point } from './disc-sticker-placement';

/** The templates with words: each carries one idea of the project. */
export type WordTemplate = 'portal' | 'window' | 'pass' | 'banner';
/** The ornaments: small, without words. */
export type Ornament = 'star' | 'bolt' | 'orbit';
export type Template = WordTemplate | Ornament;

export const WORD_TEMPLATES: readonly WordTemplate[] = ['portal', 'window', 'pass', 'banner'];
export const ORNAMENTS: readonly Ornament[] = ['star', 'bolt', 'orbit'];

// A Disc has five Disc stickers at most: its ideas, plus ornaments up to five.
const MAX_DISC_STICKERS = 5;

/**
 * Which template each idea gets, in order, and which ornaments are added: a function of the seed
 * alone. No template is used twice on one Disc.
 */
export function chooseDiscStickers(seed: number, ideas: number): { words: WordTemplate[]; ornaments: Ornament[] } {
  // Its own stream, apart from the placement's, so the choice and the places do not move together.
  const next = seededStream(seed ^ 0x5bd1e995);
  const shuffled = <T>(list: readonly T[]): T[] => {
    const out = [...list];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(next() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };
  const words = shuffled(WORD_TEMPLATES).slice(0, ideas);
  const ornaments = shuffled(ORNAMENTS).slice(0, Math.max(0, MAX_DISC_STICKERS - words.length));
  return { words, ornaments };
}

/** A template's size, as fractions of the Disc image's width, and its die-cut outline. */
export interface Shape {
  w: number;
  h: number;
  /** The die-cut outline, centred on the middle of the template's box, as fractions of the image's width. */
  outline: Point[];
}

/**
 * The points of a closed SVG path of absolute M, L, Q, C and Z commands, its curves drawn as
 * chords. The vinyl is cut along these same chords, so the outline holds exactly what is drawn.
 */
function pathPoints(d: string): Point[] {
  const tokens = d.match(/[MLQCZ]|-?\d+(?:\.\d+)?/g)!;
  const points: Point[] = [];
  let command = '';
  let i = 0;
  const number = () => Number(tokens[i++]);
  const pair = (): Point => [number(), number()];
  while (i < tokens.length) {
    if (/[A-Z]/.test(tokens[i])) command = tokens[i++];
    if (command === 'Z') continue;
    const from = points[points.length - 1];
    if (command === 'M' || command === 'L') points.push(pair());
    else if (command === 'Q') {
      const [c, to] = [pair(), pair()];
      for (let s = 1; s <= 4; s++) {
        const t = s / 4;
        const u = 1 - t;
        points.push([u * u * from[0] + 2 * u * t * c[0] + t * t * to[0], u * u * from[1] + 2 * u * t * c[1] + t * t * to[1]]);
      }
    } else if (command === 'C') {
      const [c1, c2, to] = [pair(), pair(), pair()];
      for (let s = 1; s <= 6; s++) {
        const t = s / 6;
        const u = 1 - t;
        const at = (k: 0 | 1) => u * u * u * from[k] + 3 * u * u * t * c1[k] + 3 * u * t * t * c2[k] + t * t * t * to[k];
        points.push([at(0), at(1)]);
      }
    }
  }
  // The last point is the first again: the outline closes itself.
  const [first, last] = [points[0], points[points.length - 1]];
  if (first[0] === last[0] && first[1] === last[1]) points.pop();
  return points;
}

/** A shape `w` wide, `aspect` times as wide as it is tall, cut along the SVG path drawn in a 1000 by 1000 box. */
function fromPath(d: string, w: number, aspect: number): Shape {
  const h = w / aspect;
  const outline = pathPoints(d).map(([x, y]): Point => [(x / 1000 - 0.5) * w, (y / 1000 - 0.5) * h]);
  return { w, h, outline };
}

/** A closed outline of `n` points round an ellipse, pushed out to lie just outside it. */
function ellipse(rx: number, ry: number): Point[] {
  const n = 24;
  const out = 1 / Math.cos(Math.PI / n);
  return Array.from({ length: n }, (_, i): Point => {
    const a = (i / n) * 2 * Math.PI;
    return [Math.cos(a) * rx * out, Math.sin(a) * ry * out];
  });
}

/**
 * The Pass: an upright rounded rectangle. Its round corners are drawn as chords pushed out to lie
 * just outside the arcs, so the outline holds the whole of what is drawn.
 */
function pass(w: number, aspect: number, corner: number): Shape {
  const h = w / aspect;
  const r = w * corner;
  const step = 15;
  const out = r / Math.cos((step / 2) * (Math.PI / 180));
  const outline: Point[] = [];
  for (const [cx, cy, from] of [
    [w / 2 - r, h / 2 - r, 0],
    [-w / 2 + r, h / 2 - r, 90],
    [-w / 2 + r, -h / 2 + r, 180],
    [w / 2 - r, -h / 2 + r, 270],
  ]) {
    for (let d = 0; d <= 90; d += step) {
      const a = ((from + d) * Math.PI) / 180;
      const radius = d === 0 || d === 90 ? r : out;
      outline.push([cx + Math.cos(a) * radius, cy + Math.sin(a) * radius]);
    }
  }
  return { w, h, outline };
}

/** The four-point star's points, `r` from its centre to each tip, its waist `waist` of that. */
export function starPoints(r: number, waist = 0.3): Point[] {
  return Array.from({ length: 8 }, (_, i): Point => {
    const a = (i * Math.PI) / 4 - Math.PI / 2;
    const reach = i % 2 ? r * waist : r;
    return [Math.cos(a) * reach, Math.sin(a) * reach];
  });
}

/** The lightning bolt's points, in a box `w` by `h` centred on its origin. */
export function boltPoints(w: number, h: number): Point[] {
  const at = (x: number, y: number): Point => [(x - 0.5) * w, (y - 0.5) * h];
  return [at(0.62, 0), at(0.08, 0.58), at(0.46, 0.58), at(0.34, 1), at(0.92, 0.38), at(0.54, 0.38), at(0.7, 0)];
}

// The outlines of Portal, Window and Banner are the die-cut lines in `stickers-threejs.json`
// (`come_to_the_open_side`, `open_source`, `qwencito`); what is drawn inside them is ours.
const PORTAL_PATH =
  'M 65 790 C 36 704 22 624 35 538 C 48 431 116 389 135 324 L 128 252 Q 125 209 180 171 Q 221 126 308 151 L 396 166 C 524 78 627 16 755 20 C 887 12 947 105 942 234 C 971 302 923 414 875 486 L 909 665 C 964 668 990 727 991 823 C 1000 938 967 973 904 977 L 109 987 C 35 984 13 952 12 889 Q 9 825 65 790 Z';
const WINDOW_PATH =
  'M 108 414 C 42 336 29 239 61 136 C 82 63 149 13 223 23 C 292 26 344 68 411 86 Q 460 88 498 38 Q 554 -8 612 65 C 641 74 690 53 751 53 C 874 41 943 101 962 180 C 993 220 994 298 981 352 C 1008 459 977 546 899 630 C 928 699 983 805 951 889 C 918 983 823 987 732 971 Q 640 957 565 909 C 520 978 448 988 405 900 C 328 940 269 976 169 960 Q 28 950 17 827 C -6 688 44 521 108 414 Z';
const BANNER_PATH =
  'M 57 384 Q 38 285 128 253 Q 148 180 205 150 Q 236 58 276 91 Q 330 18 352 131 Q 374 148 379 215 Q 411 119 453 240 L 485 342 L 593 350 Q 561 239 605 150 C 663 34 781 52 858 110 Q 907 167 903 309 L 946 330 C 994 355 992 434 983 473 Q 1010 548 984 614 Q 1011 740 966 814 L 823 831 Q 796 957 749 970 Q 712 975 688 914 Q 660 948 484 946 Q 427 954 403 886 L 313 879 Q 284 826 250 840 Q 204 897 155 848 Q 91 832 91 751 Q 42 733 41 676 Q 15 652 14 587 Q 3 506 50 476 Q 19 424 57 384 Z';

// Sizes, as fractions of the image's width. The ones with words take up roughly the width of the
// graphite band (0.33 of the image); the ornaments are small.
const ORNAMENT_SIZE = 0.075;
// The paper round an ornament's ink, as a fraction of its size: the die-cut margin.
export const ORNAMENT_MARGIN = 0.14;

export const SHAPES: Record<Template, Shape> = {
  portal: fromPath(PORTAL_PATH, 0.32, 1.24),
  window: fromPath(WINDOW_PATH, 0.33, 1.3),
  pass: pass(0.28, 0.78, 0.09),
  banner: fromPath(BANNER_PATH, 0.36, 1.86),
  star: { w: ORNAMENT_SIZE, h: ORNAMENT_SIZE, outline: starPoints(ORNAMENT_SIZE / 2, 0.42) },
  bolt: { w: ORNAMENT_SIZE * 0.75, h: ORNAMENT_SIZE, outline: boltPoints(ORNAMENT_SIZE * 0.75, ORNAMENT_SIZE) },
  orbit: { w: ORNAMENT_SIZE * 1.2, h: ORNAMENT_SIZE * 0.8, outline: ellipse(ORNAMENT_SIZE * 0.6, ORNAMENT_SIZE * 0.4) },
};

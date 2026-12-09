import { expect, test } from '@playwright/test';
import { placeDiscStickers, type Point } from '../../src/scripts/disc-sticker-placement';
import { chooseDiscStickers, SHAPES } from '../../src/scripts/disc-sticker-templates';

// Where the Disc stickers sit on the Disc face, worked out from a seed. These run the placement
// itself, with no page: it is a function of the seed, the outlines and the Disc face's size.

// The Disc face, as fractions of the image's width from its centre: from the Clear ring out to
// the silver rim.
const FACE = { inner: 0.1625, outer: 0.495 };

/** An upright rectangle `w` by `h`, centred on its origin, its corners rounded by `r`. */
function roundedRect(w: number, h: number, r: number): Point[] {
  const points: Point[] = [];
  const corners: [number, number, number][] = [
    [w / 2 - r, h / 2 - r, 0],
    [-w / 2 + r, h / 2 - r, 90],
    [-w / 2 + r, -h / 2 + r, 180],
    [w / 2 - r, -h / 2 + r, 270],
  ];
  for (const [cx, cy, from] of corners) {
    for (let d = 0; d <= 90; d += 15) {
      const a = ((from + d) * Math.PI) / 180;
      points.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
  }
  return points;
}

/** A shape that is not convex: a wide base with three round lobes on top, like a cloud. */
function lobed(w: number, h: number): Point[] {
  const points: Point[] = [[-w / 2, h / 2], [w / 2, h / 2], [w / 2, 0]];
  const lobe = w / 6;
  for (const cx of [w / 3, 0, -w / 3]) {
    for (let d = 0; d <= 180; d += 20) {
      const a = (d * Math.PI) / 180;
      points.push([cx + Math.cos(a) * lobe, -Math.sin(a) * (h / 2) - (cx === 0 ? 0 : -h * 0.1)]);
    }
  }
  points.push([-w / 2, 0]);
  return points;
}

// The Pass of ticket 02: 0.28 of the image wide, 0.78 as wide as it is tall, its corners rounded
// by 0.09 of its width.
const PASS = roundedRect(0.28, 0.28 / 0.78, 0.28 * 0.09);
const THREE_PASSES = [PASS, PASS, PASS];
const SEEDS = Array.from({ length: 200 }, (_, i) => i * 7919 + 1);
// Three Passes and two small ornaments, one of them not convex: the most a Disc carries.
const PASSES_AND_ORNAMENTS = [PASS, PASS, lobed(0.3, 0.2), roundedRect(0.08, 0.08, 0.02), lobed(0.1, 0.07)];

/** The outlines of the Disc this seed gives a project with this many ideas: its templates with words, then its ornaments. */
function disc(seed: number, ideas: number): Point[][] {
  const { words, ornaments } = chooseDiscStickers(seed, ideas);
  return [...words, ...ornaments].map((template) => SHAPES[template].outline);
}

/** Each set of outlines to place, with the seed to place it with: the made-up ones over every seed, and each seed's own Disc for one, two and three ideas. */
const CASES: [number, Point[][]][] = [THREE_PASSES, PASSES_AND_ORNAMENTS].flatMap((outlines) =>
  SEEDS.map((seed): [number, Point[][]] => [seed, outlines]),
).concat([1, 2, 3].flatMap((ideas) => SEEDS.map((seed): [number, Point[][]] => [seed, disc(seed, ideas)])));

/** The outline as it lies on the Disc: turned by `angle`, then moved to (x, y). */
function laid(outline: Point[], { x, y, angle }: { x: number; y: number; angle: number }): Point[] {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return outline.map(([px, py]) => [x + px * cos - py * sin, y + px * sin + py * cos]);
}

/** The edges of a closed outline. */
function edges(outline: Point[]): [Point, Point][] {
  return outline.map((p, i) => [p, outline[(i + 1) % outline.length]]);
}

/** How far the point is from the segment. */
function distance([px, py]: Point, [[ax, ay], [bx, by]]: [Point, Point]): number {
  const dx = bx - ax;
  const dy = by - ay;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - ax - t * dx, py - ay - t * dy);
}

/** Whether the point is inside the outline: a ray to the right crosses its edges an odd number of times. */
function inside([px, py]: Point, outline: Point[]): boolean {
  let crossings = 0;
  for (const [[ax, ay], [bx, by]] of edges(outline)) {
    if (ay > py !== by > py && px < ax + ((py - ay) * (bx - ax)) / (by - ay)) crossings++;
  }
  return crossings % 2 === 1;
}

/** Whether two segments cross. */
function cross([a, b]: [Point, Point], [c, d]: [Point, Point]): boolean {
  const side = (p: Point, q: Point, r: Point) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
  return side(a, b, c) !== side(a, b, d) && side(c, d, a) !== side(c, d, b);
}

/** Whether the outline lies wholly on the Disc face: inside the silver rim, and clear of the Clear ring. */
function onTheFace(outline: Point[]): boolean {
  const origin: Point = [0, 0];
  return (
    outline.every(([x, y]) => Math.hypot(x, y) <= FACE.outer) &&
    edges(outline).every((edge) => distance(origin, edge) >= FACE.inner) &&
    !inside(origin, outline)
  );
}

test('the same seed gives the same places and angles', () => {
  for (const seed of [1, 42, 123456]) {
    const places = placeDiscStickers(seed, THREE_PASSES, FACE);
    expect(places).toHaveLength(3);
    expect(placeDiscStickers(seed, THREE_PASSES, FACE)).toEqual(places);
  }
});

test('every Disc sticker lies wholly on the Disc face, clear of the Clear ring and the silver rim', () => {
  for (const [seed, outlines] of CASES) {
    placeDiscStickers(seed, outlines, FACE).forEach((place, i) => {
      expect(onTheFace(laid(outlines[i], place)), `seed ${seed}, Disc sticker ${i}`).toBe(true);
    });
  }
});

/** Whether two laid outlines overlap: their edges cross, or one lies inside the other. */
function overlap(a: Point[], b: Point[]): boolean {
  return (
    edges(a).some((ea) => edges(b).some((eb) => cross(ea, eb))) || inside(a[0], b) || inside(b[0], a)
  );
}

test('no two Disc stickers overlap, by their die-cut outlines', () => {
  for (const [seed, outlines] of CASES) {
    const shapes = placeDiscStickers(seed, outlines, FACE).map((place, i) => laid(outlines[i], place));
    shapes.forEach((a, i) =>
      shapes.slice(i + 1).forEach((b, j) => {
        expect(overlap(a, b), `seed ${seed}, Disc stickers ${i} and ${i + 1 + j}`).toBe(false);
      }),
    );
  }
});

/** How far apart two angles are, round the shorter way, in degrees. */
function apart(a: number, b: number): number {
  const d = (((a - b) * 180) / Math.PI) % 360;
  const positive = (d + 360) % 360;
  return Math.min(positive, 360 - positive);
}

test('each Disc sticker sits at its own angle, and the angles are spread over the whole turn', () => {
  // Twelve slices of 30 degrees: over many Discs, every slice gets its share.
  const slices = Array(12).fill(0);
  let count = 0;
  for (const [seed, outlines] of CASES) {
    const angles = placeDiscStickers(seed, outlines, FACE).map((place) => place.angle);
    angles.forEach((a, i) =>
      angles.slice(i + 1).forEach((b) => expect(apart(a, b), `seed ${seed}`).toBeGreaterThanOrEqual(10)),
    );
    for (const a of angles) {
      const degrees = (((a * 180) / Math.PI) % 360 + 360) % 360;
      slices[Math.floor(degrees / 30)]++;
      count++;
    }
  }
  for (const share of slices) expect(share).toBeGreaterThan(count / 12 / 2);
});

test('two different seeds give visibly different Discs', () => {
  for (const [i, seed] of SEEDS.entries()) {
    const a = placeDiscStickers(seed, THREE_PASSES, FACE);
    const b = placeDiscStickers(SEEDS[(i + 1) % SEEDS.length], THREE_PASSES, FACE);
    // Some Disc sticker has moved by at least a fifth of the Disc face's width, or turned by 20 degrees.
    const moved = a.some(
      (p, k) => Math.hypot(p.x - b[k].x, p.y - b[k].y) > (FACE.outer - FACE.inner) / 5 || apart(p.angle, b[k].angle) > 20,
    );
    expect(moved, `seeds ${seed} and ${SEEDS[(i + 1) % SEEDS.length]}`).toBe(true);
  }
});

test('outlines that cannot all fit on the Disc face are refused, not tried for ever', () => {
  const tooMany = Array(12).fill(PASS);
  expect(() => placeDiscStickers(1, tooMany, FACE)).toThrow();
});

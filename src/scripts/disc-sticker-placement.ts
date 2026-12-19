// Disc sticker placement: where each Disc sticker sits on the Disc face, and at what angle, worked
// out from a seed. A function of the seed, the Disc stickers' outlines and the Disc face's size
// alone, so the same seed gives the same Disc on every load and every machine.

/** A point, as fractions of the image's width: x to the right, y downwards. */
export type Point = readonly [number, number];

/** The Disc face: the band from the Clear ring, `inner` from the Disc's centre, out to the silver rim, `outer`. */
export interface DiscFace {
  inner: number;
  outer: number;
}

/** Where one Disc sticker's outline sits: its origin moved to (x, y) from the Disc's centre, then turned by `angle` radians. */
export interface Place {
  x: number;
  y: number;
  angle: number;
}

/** A stream of numbers in [0, 1) from a seed: mulberry32, integer arithmetic only. */
export function seededStream(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The outline as it lies on the Disc: turned by `angle`, then moved to (x, y). */
export function laid(outline: readonly Point[], { x, y, angle }: Place): Point[] {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return outline.map(([px, py]) => [x + px * cos - py * sin, y + px * sin + py * cos]);
}

type Edge = readonly [Point, Point];

function edges(outline: readonly Point[]): Edge[] {
  return outline.map((p, i) => [p, outline[(i + 1) % outline.length]] as const);
}

/** How far the Disc's centre is from the edge. */
function fromCentre([[ax, ay], [bx, by]]: Edge): number {
  const dx = bx - ax;
  const dy = by - ay;
  const t = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / (dx * dx + dy * dy)));
  return Math.hypot(ax + t * dx, ay + t * dy);
}

/** Whether the point is inside the outline: a ray to the right crosses its edges an odd number of times. */
function inside([px, py]: Point, outline: readonly Point[]): boolean {
  let crossings = 0;
  for (const [[ax, ay], [bx, by]] of edges(outline)) {
    if (ay > py !== by > py && px < ax + ((py - ay) * (bx - ax)) / (by - ay)) crossings++;
  }
  return crossings % 2 === 1;
}

/** Whether two segments cross. */
function cross([a, b]: Edge, [c, d]: Edge): boolean {
  const side = (p: Point, q: Point, r: Point) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
  return side(a, b, c) !== side(a, b, d) && side(c, d, a) !== side(c, d, b);
}

/** Whether two laid outlines overlap: their edges cross, or one lies inside the other. */
function overlap(a: readonly Point[], b: readonly Point[]): boolean {
  return edges(a).some((ea) => edges(b).some((eb) => cross(ea, eb))) || inside(a[0], b) || inside(b[0], a);
}

/** Whether the laid outline lies wholly on the Disc face. */
function onTheFace(outline: readonly Point[], face: DiscFace): boolean {
  return (
    outline.every(([x, y]) => Math.hypot(x, y) <= face.outer) &&
    edges(outline).every((edge) => fromCentre(edge) >= face.inner) &&
    !inside([0, 0], outline)
  );
}

// How many places are tried for one Disc sticker before the whole Disc is started again.
const TRIES = 400;
// How many times the Disc is started again before the outlines are taken not to fit at all.
const RESTARTS = 50;
// How far a Disc sticker may turn from lying square to the Disc's edge, either way, in radians.
const TILT = 0.35;
// How far apart any two Disc stickers' angles are at least, in radians: each has its own.
const OWN_ANGLE = (10 * Math.PI) / 180;

/** How far apart two angles are, round the shorter way. */
function apart(a: number, b: number): number {
  const d = (((a - b) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  return Math.min(d, 2 * Math.PI - d);
}

/**
 * Places each outline, in order, on the Disc face. Each is tried at places drawn from the seed's
 * stream until one fits: somewhere round the Disc, square to its edge one of four ways, then
 * tilted a little, at an angle no other Disc sticker has. Turned with the place round the Disc,
 * the angles are spread over the whole turn. If one cannot be placed, the Disc is started again, further along the same stream.
 */
export function placeDiscStickers(seed: number, outlines: readonly (readonly Point[])[], face: DiscFace): Place[] {
  const next = seededStream(seed);
  for (let restart = 0; restart < RESTARTS; restart++) {
    const places: Place[] = [];
    const shapes: Point[][] = [];
    for (const [i, outline] of outlines.entries()) {
      for (let attempt = 0; attempt < TRIES && places.length === i; attempt++) {
        const around = next() * 2 * Math.PI;
        const out = face.inner + next() * (face.outer - face.inner);
        const square = Math.floor(next() * 4) * (Math.PI / 2);
        const angle = around + square + (next() * 2 - 1) * TILT;
        const place = { x: Math.cos(around) * out, y: Math.sin(around) * out, angle };
        const shape = laid(outline, place);
        if (
          places.every((other) => apart(angle, other.angle) >= OWN_ANGLE) &&
          onTheFace(shape, face) &&
          !shapes.some((other) => overlap(shape, other))
        ) {
          places.push(place);
          shapes.push(shape);
        }
      }
      if (places.length === i) break;
    }
    if (places.length === outlines.length) return places;
  }
  throw new Error(`${outlines.length} Disc stickers do not fit on the Disc face`);
}

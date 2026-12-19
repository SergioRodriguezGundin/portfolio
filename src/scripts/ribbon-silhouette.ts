// The Ribbon silhouette: the shape on the screen that the Ribbon never leaves. Traced from
// `.scratch/ribbon/silhouette.png` as its upper and lower edges, in fractions of the screen
// (u across from the left, v down from the top), so it stretches to any screen.

type Point = [u: number, v: number];

const UPPER: Point[] = [
  [0, 0.776], [0.074, 0.676], [0.163, 0.57], [0.245, 0.539], [0.381, 0.52], [0.463, 0.483],
  [0.539, 0.42], [0.586, 0.352], [0.675, 0.171], [0.778, 0.046], [0.86, 0.005], [0.942, 0], [1, 0],
];

const LOWER: Point[] = [
  [0, 0.975], [0.087, 1], [0.197, 0.988], [0.245, 0.913], [0.286, 0.807], [0.354, 0.682],
  [0.416, 0.632], [0.491, 0.582], [0.539, 0.514], [0.614, 0.445], [0.689, 0.395], [0.757, 0.362],
  [0.833, 0.364], [0.928, 0.345], [0.983, 0.302], [1, 0.2],
];

const SAMPLES = 200;

/** An edge as a table of evenly spaced samples, with the corners of the tracing rounded off. */
function table(points: Point[]) {
  let values = Array.from({ length: SAMPLES + 1 }, (_, i) => {
    const u = i / SAMPLES;
    const next = Math.max(1, points.findIndex(([pu]) => pu >= u));
    const [u0, v0] = points[next - 1];
    const [u1, v1] = points[next];
    return v0 + ((v1 - v0) * (u - u0)) / (u1 - u0);
  });
  for (let pass = 0; pass < 3; pass++) {
    values = values.map((v, i) => (values[Math.max(0, i - 1)] + v + values[Math.min(SAMPLES, i + 1)]) / 3);
  }
  return values;
}

const upper = table(UPPER);
const lower = table(LOWER);

function sample(values: number[], u: number) {
  const at = Math.min(1, Math.max(0, u)) * SAMPLES;
  const i = Math.min(SAMPLES - 1, Math.floor(at));
  return values[i] + (values[i + 1] - values[i]) * (at - i);
}

// The least the silhouette measures across the Ribbon's own direction, so the neck of the tracing
// still leaves room for a band of squares, on a narrow screen too.
const NECK = 136;

/**
 * The silhouette's top and bottom at `u`, in pixels of a screen `width` by `height`. Where the
 * tracing is narrower than the neck it is widened about its centre line.
 */
export function silhouetteAt(u: number, width: number, height: number) {
  const centre = (at: number) => ((sample(upper, at) + sample(lower, at)) / 2) * height;
  const reach = 4 / SAMPLES;
  const from = Math.max(0, u - reach);
  const to = Math.min(1, u + reach);
  const slope = (centre(to) - centre(from)) / ((to - from) * width);
  // Measured straight down, a band on a slope is taller than it is wide.
  const least = (NECK / 2) * Math.hypot(1, slope);
  const middle = centre(u);
  const half = Math.max(((sample(lower, u) - sample(upper, u)) / 2) * height, least);
  return { top: middle - half, bottom: middle + half };
}

// The Planet: 8px dots cut by the top-right corner of the screen, with tennis-ball craters
// and a halo that thins out like a gradient. Elements marked [data-dots-clear] in Intro are kept
// free of dots.
//
// It is drawn once for the screen and never moves. Unless the visitor has asked for reduced
// motion, it leaves Intro and is fixed to the screen behind every section; otherwise it stays
// in Intro and scrolls away with it, as it does without JavaScript.

const CELL = 8; // the design system's pixel pitch
const CLEAR_MARGIN = CELL;

const BAYER = [
  [0, 32, 8, 40, 2, 34, 10, 42],
  [48, 16, 56, 24, 50, 18, 58, 26],
  [12, 44, 4, 36, 14, 46, 6, 38],
  [60, 28, 52, 20, 62, 30, 54, 22],
  [3, 35, 11, 43, 1, 33, 9, 41],
  [51, 19, 59, 27, 49, 17, 57, 25],
  [15, 47, 7, 39, 13, 45, 5, 37],
  [63, 31, 55, 23, 61, 29, 53, 21],
];

type Colour = 'ultramarine' | 'tennis-ball' | null;

const clamp = (n: number) => Math.min(1, Math.max(0, n));

function hash(x: number, y: number) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/** Smooth value noise, for the craters. */
function noise(x: number, y: number) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const fx = x - xi;
  const fy = y - yi;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);
  const a = hash(xi, yi);
  const b = hash(xi + 1, yi);
  const c = hash(xi, yi + 1);
  const d = hash(xi + 1, yi + 1);
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}

/** The colour of one cell of a field that is `cols` by `rows` cells. */
function cellColour(cx: number, cy: number, cols: number, rows: number): Colour {
  // Narrow screens get a smaller planet, so it leaves room for the heading.
  const radius = Math.min(cols * 0.3, rows * 0.42);
  const r = Math.hypot(cols * 0.88 - cx, -radius * 0.12 - cy) / radius;
  const threshold = (BAYER[cy % 8][cx % 8] + 0.5) / 64;

  if (r < 1) {
    // The planet: solid ultramarine, with craters dithered in tennis-ball.
    const crater = noise(cx / 9, cy / 9) > 0.62;
    return crater && threshold > 0.55 ? 'tennis-ball' : 'ultramarine';
  }
  if (r < 1.1) return null; // a clear ring between the planet and its halo
  const density = 0.6 * clamp(1 - (r - 1.1) / 0.5) ** 1.6;
  if (density <= threshold) return null;
  return hash(cx + 3, cy + 11) < 0.35 ? 'tennis-ball' : 'ultramarine';
}

function mount(canvas: HTMLCanvasElement) {
  // Intro: the clear boxes are measured against it, as they lie when the page is at its top.
  const host = canvas.parentElement;
  const ctx = canvas.getContext('2d');
  if (!host || !ctx) return;

  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    // Out of Intro, so nothing done to the sections ever moves it.
    document.body.prepend(canvas);
    canvas.dataset.planet = 'fixed';
    document.documentElement.dataset.planet = 'fixed';
  }

  const css = getComputedStyle(document.documentElement);
  const colours = {
    ultramarine: css.getPropertyValue('--ultramarine').trim(),
    'tennis-ball': css.getPropertyValue('--tennis-ball').trim(),
  };

  const draw = () => {
    const dpr = window.devicePixelRatio || 1;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const origin = host.getBoundingClientRect();
    const clear = [...host.querySelectorAll('[data-dots-clear]')].map((el) => {
      const box = el.getBoundingClientRect();
      return {
        left: box.left - origin.left - CLEAR_MARGIN,
        top: box.top - origin.top - CLEAR_MARGIN,
        right: box.right - origin.left + CLEAR_MARGIN,
        bottom: box.bottom - origin.top + CLEAR_MARGIN,
      };
    });

    const cols = Math.ceil(width / CELL);
    const rows = Math.ceil(height / CELL);
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const colour = cellColour(x, y, cols, rows);
        if (!colour) continue;
        const left = x * CELL;
        const top = y * CELL;
        const covered = clear.some(
          (box) => left < box.right && left + CELL > box.left && top < box.bottom && top + CELL > box.top,
        );
        if (covered) continue;
        ctx.fillStyle = colours[colour];
        ctx.fillRect(left, top, CELL, CELL);
      }
    }
    canvas.dataset.dots = 'ready';
  };

  const observer = new ResizeObserver(draw);
  observer.observe(canvas);
  observer.observe(host);
  // The clear boxes depend on the fonts: redraw once they have loaded.
  void document.fonts.ready.then(draw);
}

document.querySelectorAll<HTMLCanvasElement>('canvas[data-dots]').forEach(mount);

// A module, so its names stay out of the other scripts' scope.
export {};

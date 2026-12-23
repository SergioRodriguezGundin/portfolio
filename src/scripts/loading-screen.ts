// The Loading screen: a stream of the Grid's squares crosses it from left to right with the
// percentage riding its head. The percentage is how much of the page has arrived (`loading.ts`),
// eased so that it never jumps, and never ahead of the least the screen stays up. At 100 the
// screen is wiped away in the stream's direction, and only then does Intro make its entrance.
//
// With reduced motion there is no stream and no wipe: the percentage stands still and the screen
// leaves at a cut.

import { settle, shareSettled } from './loading';
import { pitchScale } from './scale';

const MIN = 1200; // the least the screen stays up, in ms
const CAP = 6000; // after this the page opens with whatever has arrived
const HOLD = 250; // at 100, before leaving
const LEAVE = 800; // the wipe
const EASING = 0.22; // seconds the percentage trails the arrivals by

/** The keys that scroll a page. */
const SCROLL_KEYS = new Set([' ', 'PageDown', 'PageUp', 'End', 'Home', 'ArrowDown', 'ArrowUp']);

// In design pixels, as the Grid's are: the canvas is drawn at the scale.
const CELL = 8; // the Grid's pitch, and its squares at rest and at their largest
const REST = 2;
const MAX = 6;

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const smoothstep = (a: number, b: number, n: number) => {
  const t = clamp((n - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const easeOut = (t: number) => 1 - (1 - t) ** 3;
/** A fixed scatter, 0 to 1, for a cell. */
const scatter = (x: number, y: number) => {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
};
/** The 8×8 ordered-dither threshold of a cell, 0 to 1: edges dissolve square by square. */
function dither(x: number, y: number) {
  let v = 0;
  for (let bit = 2; bit >= 0; bit--) {
    const xb = (x >> bit) & 1;
    const yb = (y >> bit) & 1;
    v = (v << 2) | (((xb ^ yb) << 1) | yb);
  }
  return (v + 0.5) / 64;
}

function mount(screen: HTMLElement, canvas: HTMLCanvasElement, percentage: HTMLElement) {
  const root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ctx = still ? null : canvas.getContext('2d');
  // The screen is this script's to take down now: the inline script no longer does it by itself.
  root.dataset.loading = 'taken';

  // Behind the screen the page is out of reach of the keyboard and of assistive technology.
  const behind = [...document.querySelectorAll<HTMLElement>('main, [data-connect-ring]')];
  for (const element of behind) element.inert = true;

  // The page stays where it is: the wheel, a swipe and the keys do not scroll it. The root keeps
  // its scroll, though: taking it away and giving it back makes the page stutter as the screen leaves.
  const lock = new AbortController();
  const stay = (event: Event) => event.preventDefault();
  window.addEventListener('wheel', stay, { passive: false, signal: lock.signal });
  window.addEventListener('touchmove', stay, { passive: false, signal: lock.signal });
  window.addEventListener(
    'keydown',
    (event) => {
      if (SCROLL_KEYS.has(event.key)) event.preventDefault();
    },
    { signal: lock.signal },
  );

  const tokens = getComputedStyle(root);
  const token = (name: string) => tokens.getPropertyValue(name).trim();
  const paper = token('--paper');
  const paperTint = token('--paper-tint');
  const night = token('--night');
  const ultramarine = token('--ultramarine');
  const tennisBall = token('--tennis-ball');

  const display = `400 1em ${token('--font-display')}`;
  void document.fonts.load(display, '0123456789%').then(
    () => {
      settle('display type');
      percentage.dataset.ready = '';
    },
    () => settle('display type'),
  );
  const text = () => settle('text type');
  void document.fonts.load(`400 1em ${token('--font-sans')}`).then(text, text);

  // Paper with every square at rest, as the Grid draws it, so the screen and the page match.
  const rest = document.createElement('canvas');
  let width = 0;
  let height = 0;
  let cols = 0;
  let rows = 0;
  let scale = 1;

  function resize() {
    if (!ctx) return;
    scale = pitchScale();
    const dpr = (window.devicePixelRatio || 1) * scale;
    width = screen.clientWidth / scale;
    height = screen.clientHeight / scale;
    cols = Math.ceil(width / CELL);
    rows = Math.ceil(height / CELL);
    for (const layer of [canvas, rest]) {
      layer.width = Math.round(width * dpr);
      layer.height = Math.round(height * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const restCtx = rest.getContext('2d')!;
    restCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    restCtx.fillStyle = paper;
    restCtx.fillRect(0, 0, width, height);
    restCtx.fillStyle = paperTint;
    const inset = (CELL - REST) / 2;
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) restCtx.fillRect(x * CELL + inset, y * CELL + inset, REST, REST);
    }
  }

  const square = (x: number, y: number, size: number, colour: string) => {
    const inset = (CELL - size) / 2;
    ctx!.fillStyle = colour;
    ctx!.fillRect(x * CELL + inset, y * CELL + inset, size, size);
  };
  /** The Ribbon's own colours: night at the edge, ultramarine through the body, tennis-ball at the core. */
  const streamSquare = (x: number, y: number, intensity: number) => {
    const size = MAX * intensity ** 0.3;
    if (size < 0.5) return;
    if (intensity < 0.5) {
      ctx!.globalAlpha = 0.35 + 0.65 * smoothstep(0, 0.2, intensity);
      square(x, y, size, night);
      ctx!.globalAlpha = 1;
      const share = smoothstep(0.22, 0.5, intensity);
      if (share * size >= 0.5) square(x, y, share * size, ultramarine);
    } else {
      square(x, y, size, ultramarine);
      const share = smoothstep(0.76, 0.96, intensity);
      if (share * size >= 0.5) square(x, y, share * size, tennisBall);
    }
  };

  /** The stream at `shown` (0 to 1) of its way across, `t` seconds in, and `leaving` (0 to 1) through the wipe. */
  function draw(shown: number, t: number, leaving: number) {
    if (!ctx || !width || !height) return;
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(rest, 0, 0, width, height);

    const margin = Math.min(8, Math.floor(cols * 0.06));
    const head = margin + shown * (cols - 2 * margin);
    const half = Math.max(4, Math.min(7, Math.floor(rows / 14)));
    const middle = Math.floor(rows * 0.56);
    for (let x = margin; x < head; x++) {
      const sway = 0.28 * Math.sin(x * 0.07 - t * 2.4) + 0.1 * Math.sin(x * 0.19 + t * 1.3);
      const nose = (head - x) / 10;
      for (let r = -half; r <= half; r++) {
        const y = middle + r;
        if (nose < 1 && dither(x, y) > nose) continue; // the head dissolves into single squares
        const d = Math.abs(r / half - sway) / 0.72;
        if (d >= 1) continue;
        const body = (1 - d * d) ** 2;
        const pulse = 0.78 + 0.22 * Math.sin(x * 0.33 - t * 9 + r * 0.8);
        // Bright squares carried along the stream, so it reads as flowing rightwards.
        const spark = scatter(x - Math.floor(t * 26), y) > 0.9 ? 0.3 : 0;
        streamSquare(x, y, Math.min(1, body * pulse + spark * body));
      }
    }

    // The percentage rides the stream's head, and stays on the screen at either end.
    // Worked out in design pixels, as the stream is, and placed in the page's.
    const percentageWidth = percentage.offsetWidth / scale;
    const left = Math.max(margin * CELL, head * CELL - percentageWidth);
    const top = (middle - half) * CELL - percentage.offsetHeight / scale - 12;
    percentage.style.transform = `translate(${left * scale}px, ${top * scale}px)`;

    if (leaving <= 0) return;
    const front = easeOut(leaving) * 1.2 - 0.1;
    for (let x = 0; x < cols; x++) {
      const f = x / cols;
      if (f < front - 0.08) ctx.clearRect(x * CELL, 0, CELL, height);
      else if (f < front + 0.08) {
        for (let y = 0; y < rows; y++) {
          if (dither(x, y) < (front + 0.08 - f) / 0.16) ctx.clearRect(x * CELL, y * CELL, CELL, CELL);
        }
      }
    }
    const cut = clamp((front * width - left) / Math.max(1, percentageWidth));
    percentage.style.clipPath = `inset(0 0 0 ${cut * 100}%)`;
  }

  function leave() {
    for (const element of behind) element.inert = false;
    lock.abort();
    delete root.dataset.loading; // Intro makes its entrance
    screen.remove();
  }

  const began = performance.now();
  let last = began;
  let shown = 0;
  let phase: 'loading' | 'full' | 'leaving' = 'loading';
  let phaseAt = 0;

  function frame(now: number) {
    const elapsed = now - began;
    // By the clock, not by the frame: where frames are few the percentage keeps its pace.
    const dt = (now - last) / 1000;
    last = now;

    const here = elapsed >= CAP ? 1 : shareSettled();
    shown = Math.min(shown + (here - shown) * (1 - Math.exp(-dt / EASING)), elapsed / MIN);
    if (here === 1 && shown > 0.995) shown = 1;
    percentage.textContent = `${Math.round(shown * 100)}%`;

    if (phase === 'loading' && shown === 1) [phase, phaseAt] = ['full', now];
    if (phase === 'full' && now - phaseAt >= HOLD) {
      if (still) return leave();
      [phase, phaseAt] = ['leaving', now];
      screen.dataset.leaving = '';
    }
    const leaving = phase === 'leaving' ? clamp((now - phaseAt) / LEAVE) : 0;
    draw(shown, elapsed / 1000, leaving);
    if (leaving === 1) return leave();
    requestAnimationFrame(frame);
  }

  new ResizeObserver(resize).observe(screen);
  resize();
  requestAnimationFrame(frame);
}

const screen = document.querySelector<HTMLElement>('[data-loading-screen]');
const canvas = screen?.querySelector('canvas');
const percentage = screen?.querySelector<HTMLElement>('[data-loading-percentage]');
if (screen && canvas && percentage && 'loading' in document.documentElement.dataset) {
  mount(screen, canvas, percentage);
}

// A module, so its names stay out of the other scripts' scope.
export {};

// The Grid: a fixed grid of squares over the whole screen. The squares never move; each only
// changes size and colour, for the Ribbon waving through it inside the Ribbon silhouette and for
// the Pointer halo. Only palette colours are drawn, at full strength or less.
//
// An element marked `data-quiet-zone` is a Quiet zone for as long as it is seen: the halo shrinks
// as it nears the element's box and is gone at its edge.
//
// Unless the visitor has asked for reduced motion, it leaves Intro and is fixed to the screen
// behind every section. Otherwise it stays in Intro, scrolls away with it, and shows the Ribbon
// as one still frame with no Pointer halo.

import { settle } from './loading';
import { silhouetteAt } from './ribbon-silhouette';
import { pitchScale } from './scale';

// Sizes in design pixels: the canvas is drawn at the scale, so on a large screen each is larger.
const CELL = 8; // the design system's pixel pitch
const REST = 2; // a square away from the Ribbon and the pointer
const MAX = 6; // the largest square: 2px of paper always shows between neighbours
const HALO_RADIUS = 120;
const HALO_MAX = 4;
const HALO_LAG = 0.08; // seconds the halo trails the pointer by
const HALO_FADE = 0.5; // seconds it takes to die away
const FRAME = 1000 / 30;
const STILL = 5; // the moment shown with reduced motion
const REACH = 0.92; // how much of the silhouette's half-height the Ribbon may use
const TAU = Math.PI * 2;

type RGB = [number, number, number];

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const smoothstep = (a: number, b: number, n: number) => {
  const t = clamp((n - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const css = ([r, g, b]: RGB) => `rgb(${Math.round(r)},${Math.round(g)},${Math.round(b)})`;

function parse(hex: string): RGB {
  const n = parseInt(hex.trim().slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
}

/** What the Ribbon is doing in one column of the Grid at one moment. */
function ribbonColumn(u: number, t: number) {
  // Now and then a gap opens in the core, somewhere along the Ribbon, and it widens around it.
  const splitting = smoothstep(0.35, 0.75, Math.sin((TAU * t) / 37) * Math.sin((TAU * t) / 23 + 1));
  const splitAt = 0.5 + 0.3 * Math.sin((TAU * t) / 61);
  const gap = splitting * Math.max(0, 1 - ((u - splitAt) / 0.16) ** 2);

  // Sums of waves whose periods share no beat, so no loop can be recognised.
  // It is widest towards the two corners of the screen it runs between.
  const corner = Math.abs(2 * u - 1) ** 1.5;
  const width = Math.min(
    REACH - 0.04,
    (0.64 + 0.2 * corner + 0.12 * Math.sin(TAU * (u * 0.9 - t / 13)) + 0.05 * Math.sin(TAU * (u * 2.1 + t / 7.3))) *
      (1 + 0.3 * gap),
  );
  const sway = 0.62 * Math.sin(TAU * (u * 1.15 - t / 14)) + 0.38 * Math.sin(TAU * (u * 2.6 + t / 9.1) + 1.7);
  const centre = (REACH - width) * sway;

  // Now and then a thin second arm leaves the Ribbon and joins it again.
  const arming = smoothstep(0.3, 0.7, Math.sin((TAU * t) / 29 + 2) * Math.sin((TAU * t) / 41));
  const armAt = 0.5 + 0.25 * Math.sin((TAU * t) / 53 + 1);
  const arm = 0.75 * arming * Math.max(0, 1 - ((u - armAt) / 0.3) ** 2);
  const armWidth = 0.1;
  const armCentre = (REACH - armWidth) * 0.7 * Math.sin(TAU * (u * 1.6 + t / 17) + 3);

  return { width, centre, gap, arm, armWidth, armCentre };
}

/** The Ribbon's intensity, 0 to 1, at `s`: -1 on the silhouette's upper edge, 1 on its lower. */
function ribbonAt(column: ReturnType<typeof ribbonColumn>, s: number) {
  const d = Math.abs(s - column.centre) / column.width;
  // A bell: a full core and a long tail, so the edges dissolve.
  let intensity = d < 1 ? (1 - d * d) ** 2 * (1 - column.gap * (1 - smoothstep(0.1, 0.5, d))) : 0;
  if (column.arm > 0) {
    const armD = Math.abs(s - column.armCentre) / column.armWidth;
    if (armD < 1) intensity = Math.max(intensity, column.arm * (1 - armD * armD) ** 2);
  }
  return intensity;
}

function mount(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return settle('grid'); // it will not be drawn: the Loading screen does not wait for it

  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!still) {
    // Out of Intro, so nothing done to the sections ever moves it.
    document.body.prepend(canvas);
    canvas.dataset.fixed = '';
    document.documentElement.dataset.grid = 'fixed';
  }

  const tokens = getComputedStyle(document.documentElement);
  const night = parse(tokens.getPropertyValue('--night'));
  const ultramarine = parse(tokens.getPropertyValue('--ultramarine'));
  const tennisBall = parse(tokens.getPropertyValue('--tennis-ball'));
  const paperTint = css(parse(tokens.getPropertyValue('--paper-tint')));

  // Only palette colours, each at some strength. One colour gives way to the next as a square of
  // the next growing inside it, never as a mix of the two.
  type Paint = { size: number; colour: RGB; alpha: number; inner?: RGB; share: number };

  /** Night at the Ribbon's edge, ultramarine through its body, tennis-ball at its core. */
  const ribbonPaint = (intensity: number): Paint => {
    const size = MAX * intensity ** 0.3;
    if (intensity < 0.5) {
      const share = smoothstep(0.22, 0.5, intensity);
      return { size, colour: night, alpha: 0.35 + 0.65 * smoothstep(0, 0.2, intensity), inner: ultramarine, share };
    }
    return { size, colour: ultramarine, alpha: 1, inner: tennisBall, share: smoothstep(0.76, 0.96, intensity) };
  };
  /** Ultramarine at the halo's rim, tennis-ball at its centre. */
  const haloPaint = (nearness: number): Paint => ({
    size: REST + (HALO_MAX - REST) * nearness,
    colour: ultramarine,
    alpha: 0.35 + 0.65 * smoothstep(0, 0.4, nearness),
    inner: tennisBall,
    share: smoothstep(0.45, 0.95, nearness),
  });

  // Every square at rest, drawn once for the screen's size and copied under each frame.
  const rest = document.createElement('canvas');
  // The canvas's size in design pixels, and how many pixels of the page one of them is.
  let width = 0;
  let height = 0;
  let cols = 0;
  let rows = 0;
  let scale = 1;

  const resize = () => {
    scale = pitchScale();
    const dpr = (window.devicePixelRatio || 1) * scale;
    width = canvas.clientWidth / scale;
    height = canvas.clientHeight / scale;
    cols = Math.ceil(width / CELL);
    rows = Math.ceil(height / CELL);
    for (const layer of [canvas, rest]) {
      layer.width = Math.round(width * dpr);
      layer.height = Math.round(height * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const restCtx = rest.getContext('2d')!;
    restCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    restCtx.fillStyle = paperTint;
    const inset = (CELL - REST) / 2;
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) restCtx.fillRect(x * CELL + inset, y * CELL + inset, REST, REST);
    }
  };

  // `room` is how much of itself the halo may be, 0 to 1, for the Quiet zones near it.
  const halo = { x: 0, y: 0, targetX: 0, targetY: 0, present: false, strength: 0, room: 1 };

  const quietZones = [...document.querySelectorAll<HTMLElement>('[data-quiet-zone]')];
  /** The halo's room where it is now: none at a Quiet zone's edge, all of it a full radius away. */
  const roomForHalo = () => {
    let room = 1;
    const box = canvas.getBoundingClientRect();
    for (const zone of quietZones) {
      // A zone counts only while what it protects is seen: not in a section that has faded away.
      if (zone.checkVisibility?.({ checkOpacity: true, checkVisibilityCSS: true }) === false) continue;
      const rect = zone.getBoundingClientRect();
      if (!rect.width || !rect.height) continue;
      const left = (rect.left - box.left) / scale;
      const top = (rect.top - box.top) / scale;
      const dx = Math.max(left - halo.x, 0, halo.x - (left + rect.width / scale));
      const dy = Math.max(top - halo.y, 0, halo.y - (top + rect.height / scale));
      room = Math.min(room, Math.hypot(dx, dy) / HALO_RADIUS);
    }
    return room;
  };

  const fill = (x: number, y: number, size: number, colour: RGB) => {
    const inset = (CELL - size) / 2;
    ctx.fillStyle = css(colour);
    ctx.fillRect(x * CELL + inset, y * CELL + inset, size, size);
  };
  const square = (x: number, y: number, { size, colour, alpha, inner, share }: Paint) => {
    ctx.clearRect(x * CELL, y * CELL, CELL, CELL);
    if (size < 0.5) return;
    if (share < 1 || !inner) {
      ctx.globalAlpha = alpha;
      fill(x, y, size, colour);
      ctx.globalAlpha = 1;
    }
    if (inner && share * size >= 0.5) fill(x, y, share * size, inner);
  };

  /** How near the halo's centre the cell is, 0 to 1. */
  const nearness = (x: number, y: number) => {
    if (halo.strength <= 0 || halo.room <= 0) return 0;
    const distance = Math.hypot((x + 0.5) * CELL - halo.x, (y + 0.5) * CELL - halo.y);
    // Near a Quiet zone it is both smaller and fainter, so it never reaches into the zone.
    return halo.strength * halo.room * smoothstep(0, 1, 1 - distance / (HALO_RADIUS * halo.room));
  };

  const draw = (t: number) => {
    if (!width || !height) return;
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(rest, 0, 0, width, height);

    // The Ribbon, column by column, only between the silhouette's edges.
    for (let x = 0; x < cols; x++) {
      const u = ((x + 0.5) * CELL) / width;
      const { top, bottom } = silhouetteAt(u, width, height);
      const middle = (top + bottom) / 2;
      const half = (bottom - top) / 2;
      const column = ribbonColumn(u, t);
      const first = Math.max(0, Math.ceil(top / CELL - 0.5));
      const last = Math.min(rows - 1, Math.floor(bottom / CELL - 0.5));
      for (let y = first; y <= last; y++) {
        const intensity = ribbonAt(column, ((y + 0.5) * CELL - middle) / half);
        if (intensity <= 0) continue;
        // Over the Ribbon the halo adds to it.
        const near = nearness(x, y);
        const paint = ribbonPaint(Math.min(1, intensity + 0.5 * near));
        // At the Ribbon's faint edge the halo can be the larger of the two.
        const over = near > 0 ? haloPaint(near) : null;
        square(x, y, over && over.size > paint.size ? over : paint);
      }
    }

    // The Pointer halo, wherever the Ribbon is not.
    if (halo.strength > 0) {
      const reach = Math.ceil(HALO_RADIUS / CELL);
      const cx = Math.floor(halo.x / CELL);
      const cy = Math.floor(halo.y / CELL);
      for (let y = Math.max(0, cy - reach); y <= Math.min(rows - 1, cy + reach); y++) {
        for (let x = Math.max(0, cx - reach); x <= Math.min(cols - 1, cx + reach); x++) {
          const near = nearness(x, y);
          if (near <= 0) continue;
          const u = ((x + 0.5) * CELL) / width;
          const { top, bottom } = silhouetteAt(u, width, height);
          const s = ((y + 0.5) * CELL - (top + bottom) / 2) / ((bottom - top) / 2);
          if (Math.abs(s) < 1 && ribbonAt(ribbonColumn(u, t), s) > 0) continue; // drawn with the Ribbon
          square(x, y, haloPaint(near));
        }
      }
    }
    canvas.dataset.grid = 'ready';
    settle('grid');
  };

  if (still) {
    new ResizeObserver(() => {
      resize();
      draw(STILL);
    }).observe(canvas);
    return;
  }

  new ResizeObserver(resize).observe(canvas);

  // Only a pointer that hovers has a halo: touch gets none.
  window.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch') return;
    const box = canvas.getBoundingClientRect();
    halo.targetX = (event.clientX - box.left) / scale;
    halo.targetY = (event.clientY - box.top) / scale;
    if (!halo.present && halo.strength <= 0) {
      halo.x = halo.targetX;
      halo.y = halo.targetY;
    }
    halo.present = true;
  });
  const leave = () => (halo.present = false);
  document.documentElement.addEventListener('pointerleave', leave);
  window.addEventListener('blur', leave);

  // The browser stops calling this while the tab is hidden, and the Ribbon stops with it.
  let last = 0;
  let clock = 0;
  const frame = (now: number) => {
    requestAnimationFrame(frame);
    const elapsed = now - last;
    if (elapsed < FRAME - 1) return;
    // After a pause the Ribbon picks up where it was, instead of jumping ahead.
    const dt = Math.min(elapsed, 100) / 1000;
    last = now;
    clock += dt;
    halo.strength = clamp(halo.strength + (halo.present ? dt : -dt) / HALO_FADE);
    const follow = 1 - Math.exp(-dt / HALO_LAG);
    halo.x += (halo.targetX - halo.x) * follow;
    halo.y += (halo.targetY - halo.y) * follow;
    halo.room = halo.strength > 0 ? roomForHalo() : 1;
    draw(clock);
  };
  requestAnimationFrame(frame);
}

document.querySelectorAll<HTMLCanvasElement>('canvas[data-grid]').forEach(mount);

// A module, so its names stay out of the other scripts' scope.
export {};

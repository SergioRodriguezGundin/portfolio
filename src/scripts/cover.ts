// Cover: composes a project's Cover into one image, in the fixed layout of a game cover.
// From the top: the Cover strip, with the Cover logo; the Cover title
// on the brand colour; the Cover illustration on its paper panel. The same composed canvas
// serves the flat list and the Case.

export interface CoverParts {
  name: string;
  /** Address of the Cover logo. It is printed in night, whatever its own colours. */
  logo: string;
  /** Third-party brand colours; the first is the Cover's ground. */
  colours: string[];
  /** Address of the Cover illustration; without one its panel is bare paper. */
  illustration?: string;
}

// The printed sheet behind a Case's glass, in pixels: 122.5 x 125.5 mm, a little taller than wide.
export const COVER_WIDTH = 1000;
export const COVER_HEIGHT = 1024;

// The Cover strip, across the top: paper, cut on the right by a night corner with a slanted edge.
const STRIP_HEIGHT = 124;
const CORNER_TOP = COVER_WIDTH * 0.65;
const CORNER_BOTTOM = COVER_WIDTH * 0.55;
const LOGO_LEFT = 36;
const LOGO_MAX_HEIGHT = STRIP_HEIGHT * 0.46;
const LOGO_MAX_WIDTH = CORNER_BOTTOM - LOGO_LEFT * 2.5;
// The panel of the Cover illustration: a whole number of the illustration's x4 pixels each way.
export const PANEL_MARGIN = 20;
export const PANEL_WIDTH = COVER_WIDTH - PANEL_MARGIN * 2;
export const PANEL_HEIGHT = 572;
const PANEL_TOP = COVER_HEIGHT - PANEL_HEIGHT;
// The Cover title, between the strip and the panel.
const TITLE_MARGIN = 30;
const TITLE_PADDING = 22;
// The design system's headline tracking.
export const DISPLAY_TRACKING = -0.031;
// Display type sits a little high of its middle line; this fraction of its strip's height sets it back.
export const OPTICAL_DROP = 0.03;

/** What a Case's print is drawn with: the design system's night, paper, display typeface and sans. */
export function printInks(): { night: string; paper: string; display: string; sans: string } {
  const css = getComputedStyle(document.documentElement);
  const read = (name: string) => css.getPropertyValue(name).trim();
  return { night: read('--night'), paper: read('--paper'), display: read('--font-display'), sans: read('--font-sans') };
}

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Cover: could not load ${src}`));
    image.src = src;
  });
}

/** The picture in one ink: its shape kept, every colour of its own replaced. */
export function inked(image: HTMLImageElement, width: number, height: number, ink: string): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(width);
  canvas.height = Math.ceil(height);
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  ctx.globalCompositeOperation = 'source-in';
  ctx.fillStyle = ink;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  return canvas;
}

/** How light a `#rrggbb` colour is, 0 to 1: its relative luminance. */
function luminance(hex: string): number {
  const n = parseInt(hex.replace('#', ''), 16);
  const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map((c) => {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Whichever of the two inks reads better on the ground: the one with the higher contrast. */
export function inkOn(ground: string, night: string, paper: string): string {
  const contrast = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  const on = luminance(ground);
  return contrast(on, luminance(night)) >= contrast(on, luminance(paper)) ? night : paper;
}

/**
 * The text on one line, and on two for each place it can be broken: between any two words, or
 * only between its sentences when it has more than one.
 */
function settings(text: string): string[][] {
  const words = text.trim().split(/\s+/);
  const breaks = words.map((_, i) => i).slice(1);
  const betweenSentences = breaks.filter((i) => /[.!?]$/.test(words[i - 1]));
  const all = [[words.join(' ')]];
  for (const i of betweenSentences.length ? betweenSentences : breaks) {
    all.push([words.slice(0, i).join(' '), words.slice(i).join(' ')]);
  }
  return all;
}

/** The leading of display type set on two lines, as a fraction of its size. */
export const DISPLAY_LINE_HEIGHT = 0.92;

/**
 * The text in display type as large as fits the room, on one line or two, and no larger than
 * `room.maxSize`: its lines, its size and the width of its widest line. Of two settings of one
 * size, the one on a single line is taken. `ctx` is left set to that size and tracking.
 */
export function fitDisplay(
  ctx: CanvasRenderingContext2D,
  text: string,
  room: { width: number; height: number; maxSize?: number },
  fontOf: (size: number) => string,
): { lines: string[]; size: number; width: number } {
  ctx.font = fontOf(100);
  ctx.letterSpacing = `${100 * DISPLAY_TRACKING}px`;
  let fit = { lines: [text], size: 0, width: 0 };
  for (const lines of settings(text)) {
    const widest = Math.max(...lines.map((line) => ctx.measureText(line).width));
    const size = Math.floor(
      Math.min((room.width / widest) * 100, room.height / (lines.length * DISPLAY_LINE_HEIGHT), room.maxSize ?? Infinity),
    );
    if (size > fit.size) fit = { lines, size, width: (widest * size) / 100 };
  }
  ctx.font = fontOf(fit.size);
  ctx.letterSpacing = `${fit.size * DISPLAY_TRACKING}px`;
  return fit;
}

/** Draws the Cover onto `canvas`. Resolves once it is complete; the page's fonts are awaited first. */
export async function composeCover(canvas: HTMLCanvasElement, parts: CoverParts): Promise<void> {
  const { night, paper, display } = printInks();
  const displayFont = (size: number) => `400 ${size}px ${display}`;

  const [logo, illustration] = await Promise.all([
    // A part that fails to load is left out; the rest of the Cover is still drawn.
    loadImage(parts.logo).catch(() => undefined),
    parts.illustration ? loadImage(parts.illustration).catch(() => undefined) : undefined,
    document.fonts.load(displayFont(100), parts.name),
  ]);

  canvas.width = COVER_WIDTH;
  canvas.height = COVER_HEIGHT;
  const ctx = canvas.getContext('2d')!;
  const brand = parts.colours[0];
  // The Cover title is night, or paper where the brand colour is too dark for night.
  const onBrand = inkOn(brand, night, paper);

  // The ground: the brand colour.
  ctx.fillStyle = brand;
  ctx.fillRect(0, 0, COVER_WIDTH, COVER_HEIGHT);

  // Cover strip: paper, with the night corner on the right.
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, COVER_WIDTH, STRIP_HEIGHT);
  ctx.fillStyle = night;
  ctx.beginPath();
  ctx.moveTo(CORNER_TOP, 0);
  ctx.lineTo(COVER_WIDTH, 0);
  ctx.lineTo(COVER_WIDTH, STRIP_HEIGHT);
  ctx.lineTo(CORNER_BOTTOM, STRIP_HEIGHT);
  ctx.closePath();
  ctx.fill();

  // Cover logo, in night on the strip's paper.
  if (logo) {
    const scale = Math.min(LOGO_MAX_HEIGHT / logo.height, LOGO_MAX_WIDTH / logo.width);
    const mark = inked(logo, logo.width * scale, logo.height * scale, night);
    ctx.drawImage(mark, LOGO_LEFT, Math.round((STRIP_HEIGHT - mark.height) / 2));
  }

  // Cover title: the name, as large as fits between the strip and the panel, on one line or two.
  const room = { width: COVER_WIDTH - TITLE_MARGIN * 2, height: PANEL_TOP - STRIP_HEIGHT - TITLE_PADDING * 2 };
  const title = fitDisplay(ctx, parts.name, room, displayFont);
  ctx.fillStyle = onBrand;
  ctx.textBaseline = 'middle';
  const lineHeight = title.size * DISPLAY_LINE_HEIGHT;
  const firstLine = (STRIP_HEIGHT + PANEL_TOP) / 2 - ((title.lines.length - 1) * lineHeight) / 2;
  for (const [i, line] of title.lines.entries()) {
    ctx.fillText(line, TITLE_MARGIN, firstLine + i * lineHeight + title.size * OPTICAL_DROP);
  }

  // Cover illustration, filling its paper panel down to the foot of the Cover, its pixels kept square.
  ctx.fillStyle = paper;
  ctx.fillRect(PANEL_MARGIN, PANEL_TOP, PANEL_WIDTH, PANEL_HEIGHT);
  if (illustration) {
    const scale = Math.max(PANEL_WIDTH / illustration.width, PANEL_HEIGHT / illustration.height);
    const w = illustration.width * scale;
    const h = illustration.height * scale;
    ctx.save();
    ctx.beginPath();
    ctx.rect(PANEL_MARGIN, PANEL_TOP, PANEL_WIDTH, PANEL_HEIGHT);
    ctx.clip();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(illustration, PANEL_MARGIN + (PANEL_WIDTH - w) / 2, PANEL_TOP + (PANEL_HEIGHT - h) / 2, w, h);
    ctx.restore();
  }
}

// Cover: composes a project's Cover illustration, Cover logo and name into one image,
// in the fixed layout of a game cover. The logo and the Name band always sit over the
// illustration. The same composed canvas serves the flat list and, later, the Case.

export interface CoverParts {
  name: string;
  /** Address of the Cover logo, drawn in its own colours. */
  logo: string;
  /** Third-party brand colours; the first is the flat fill when there is no illustration. */
  colours: string[];
  /** Address of the Cover illustration. */
  illustration?: string;
}

// The printed sheet behind a Case's glass, in pixels: 122.5 x 125.5 mm, a little taller than wide.
export const COVER_WIDTH = 1000;
export const COVER_HEIGHT = 1024;

const MARGIN = COVER_WIDTH * 0.05;
const LOGO_BOX_HEIGHT = COVER_HEIGHT * 0.15;
const LOGO_PADDING = LOGO_BOX_HEIGHT * 0.24;
const LOGO_MAX_WIDTH = COVER_WIDTH * 0.42;
// The Name band. The Back cover's band is the same size.
export const BAND_HEIGHT = COVER_HEIGHT * 0.17;
export const BAND_FONT_SIZE = Math.round(BAND_HEIGHT * 0.52);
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

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Cover: could not load ${src}`));
    image.src = src;
  });
}

/** Draws the Cover onto `canvas`. Resolves once it is complete; the page's fonts are awaited first. */
export async function composeCover(canvas: HTMLCanvasElement, parts: CoverParts): Promise<void> {
  const { night, paper, display } = printInks();
  const bandFont = `400 ${BAND_FONT_SIZE}px ${display}`;

  const [logo, illustration] = await Promise.all([
    // A part that fails to load is left out; the rest of the Cover is still drawn.
    loadImage(parts.logo).catch(() => undefined),
    parts.illustration ? loadImage(parts.illustration).catch(() => undefined) : undefined,
    document.fonts.load(bandFont, parts.name),
  ]);

  canvas.width = COVER_WIDTH;
  canvas.height = COVER_HEIGHT;
  const ctx = canvas.getContext('2d')!;

  // Cover illustration, filling the Cover; without one, a flat fill in the brand colour.
  ctx.fillStyle = parts.colours[0];
  ctx.fillRect(0, 0, COVER_WIDTH, COVER_HEIGHT);
  if (illustration) {
    const scale = Math.max(COVER_WIDTH / illustration.width, COVER_HEIGHT / illustration.height);
    const w = illustration.width * scale;
    const h = illustration.height * scale;
    ctx.drawImage(illustration, (COVER_WIDTH - w) / 2, (COVER_HEIGHT - h) / 2, w, h);
  }

  // Cover logo, in a night box in the top-left corner sized to the logo.
  if (logo) {
    const logoScale = Math.min((LOGO_BOX_HEIGHT - LOGO_PADDING * 2) / logo.height, LOGO_MAX_WIDTH / logo.width);
    const logoWidth = logo.width * logoScale;
    const logoHeight = logo.height * logoScale;
    ctx.fillStyle = night;
    ctx.fillRect(MARGIN, MARGIN, logoWidth + LOGO_PADDING * 2, LOGO_BOX_HEIGHT);
    ctx.drawImage(logo, MARGIN + LOGO_PADDING, MARGIN + (LOGO_BOX_HEIGHT - logoHeight) / 2, logoWidth, logoHeight);
  }

  // Name band, across the full width of the bottom.
  ctx.fillStyle = night;
  ctx.fillRect(0, COVER_HEIGHT - BAND_HEIGHT, COVER_WIDTH, BAND_HEIGHT);
  ctx.fillStyle = paper;
  ctx.font = bandFont;
  ctx.letterSpacing = `${BAND_FONT_SIZE * DISPLAY_TRACKING}px`;
  ctx.textBaseline = 'middle';
  ctx.fillText(parts.name, MARGIN, COVER_HEIGHT - BAND_HEIGHT / 2 + BAND_HEIGHT * OPTICAL_DROP, COVER_WIDTH - MARGIN * 2);
}

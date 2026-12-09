// Back cover: composes the printed sheet at the back of a Case, the Back cover with a Spine
// folded forward on each side, into one image. The design is provisional: the project's
// third-party brand colour and its name.

import { DISPLAY_TRACKING, OPTICAL_DROP, printInks, type CoverParts } from './cover';

export type BackCoverParts = Pick<CoverParts, 'name' | 'colours'>;

// The sheet unfolded, in pixels: 165.6 x 122.6 mm. From left to right, as seen from behind
// the Case: the right Spine, the Back cover, the left Spine. Each Spine is 13 mm wide.
const SHEET_WIDTH = 1384;
const SHEET_HEIGHT = 1024;
const SPINE_WIDTH = Math.round((SHEET_WIDTH * 13) / 165.6);

const MARGIN = SHEET_HEIGHT * 0.05;
// The provisional band that carries the name.
const BAND_HEIGHT = SHEET_HEIGHT * 0.17;
const BAND_FONT_SIZE = Math.round(BAND_HEIGHT * 0.52);
const SPINE_FONT_SIZE = Math.round(SPINE_WIDTH * 0.5);

/** Draws the sheet onto `canvas`. Resolves once it is complete; the page's fonts are awaited first. */
export async function composeBackCover(canvas: HTMLCanvasElement, parts: BackCoverParts): Promise<void> {
  const { night, paper, display } = printInks();
  const fontOf = (size: number) => `400 ${size}px ${display}`;
  await document.fonts.load(fontOf(BAND_FONT_SIZE), parts.name);

  canvas.width = SHEET_WIDTH;
  canvas.height = SHEET_HEIGHT;
  const ctx = canvas.getContext('2d')!;
  ctx.textBaseline = 'middle';
  /** Sets the name in paper from `x`, its middle line on `y`, no longer than `room`. */
  function setName(size: number, x: number, y: number, room: number) {
    ctx.fillStyle = paper;
    ctx.font = fontOf(size);
    ctx.letterSpacing = `${size * DISPLAY_TRACKING}px`;
    ctx.fillText(parts.name, x, y, room);
  }

  // Back cover: a flat fill in the brand colour, with the name on a night band across the bottom.
  ctx.fillStyle = parts.colours[0];
  ctx.fillRect(0, 0, SHEET_WIDTH, SHEET_HEIGHT);
  ctx.fillStyle = night;
  ctx.fillRect(0, SHEET_HEIGHT - BAND_HEIGHT, SHEET_WIDTH, BAND_HEIGHT);
  setName(
    BAND_FONT_SIZE,
    SPINE_WIDTH + MARGIN,
    SHEET_HEIGHT - BAND_HEIGHT / 2 + BAND_HEIGHT * OPTICAL_DROP,
    SHEET_WIDTH - (SPINE_WIDTH + MARGIN) * 2,
  );

  // Spines: night, with the name reading top to bottom. Each strip is seen upright from its
  // own side of the Case, so both are drawn the same way.
  for (const left of [0, SHEET_WIDTH - SPINE_WIDTH]) {
    ctx.fillStyle = night;
    ctx.fillRect(left, 0, SPINE_WIDTH, SHEET_HEIGHT);
    ctx.save();
    ctx.translate(left + SPINE_WIDTH / 2, MARGIN);
    ctx.rotate(Math.PI / 2);
    setName(SPINE_FONT_SIZE, 0, SPINE_WIDTH * OPTICAL_DROP, SHEET_HEIGHT - MARGIN * 2);
    ctx.restore();
  }
}

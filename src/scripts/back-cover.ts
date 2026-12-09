// Back cover: composes the printed sheet at the back of a Case, the Back cover with a Spine
// folded forward on each side, into one image. The Back cover is laid out like the back of a
// game, from the top: the Tagline, the Screenshots beside the Feature list, the Requirements
// strip and the Credits line. A part the project does not have is left out and the rest closes up.

import {
  DISPLAY_LINE_HEIGHT,
  DISPLAY_TRACKING,
  OPTICAL_DROP,
  fitDisplay,
  inkOn,
  inked,
  loadImage,
  printInks,
  type CoverParts,
} from './cover';

export interface BackCoverParts extends Pick<CoverParts, 'name' | 'colours'> {
  /** Without one, the name is set in its place. */
  tagline?: string;
  /** Addresses of the Screenshots: none, one or two. */
  screenshots: string[];
  /** The Feature list: the milestones' titles. */
  features: string[];
  /** The stack. A technology with no icon is printed by its name. */
  stack: { name: string; icon?: string }[];
  /** The Credits line: employer, role and period. */
  credits: string[];
}

/** Where a part is printed, in the sheet's pixels. */
export interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** Where each part of a composed Back cover is; a part that was left out has no box. */
export interface BackCoverLayout {
  backCover: Box;
  tagline: Box;
  screenshots: Box[];
  features?: Box;
  requirementsStrip?: Box;
  /** One per technology of the stack, in its order. */
  requirements: Box[];
  credits?: Box;
}

// The sheet unfolded, in pixels: 165.6 x 122.6 mm. From left to right, as seen from behind
// the Case: the right Spine, the Back cover, the left Spine. Each Spine is 13 mm wide.
const SHEET_WIDTH = 1384;
const SHEET_HEIGHT = 1024;
const SPINE_WIDTH = Math.round((SHEET_WIDTH * 13) / 165.6);
const SPINE_FONT_SIZE = Math.round(SPINE_WIDTH * 0.5);
const SPINE_MARGIN = SHEET_HEIGHT * 0.05;

// The Back cover's column: what is printed keeps this far from the Spines.
const PAD = 50;
const LEFT = SPINE_WIDTH + PAD;
const WIDTH = SHEET_WIDTH - LEFT * 2;
// The Tagline's room, and the largest it is set.
const TAGLINE = { top: 48, width: WIDTH, height: 260, maxSize: 150 };
// The Screenshots, and the Feature list beside them. A Screenshot is 80 pixels a side, enlarged x4.
const MIDDLE_TOP = 348;
const FRAME = 320;
const FRAME_GAP = 36;
const FRAME_SHADOW = 12;
// The Feature list's type: this large beside the Screenshots or alone, smaller if it has to be.
const FEATURE_SIZE = { beside: 30, alone: 46, least: 16 };
const FEATURE_LINE_HEIGHT = 1.2;
const FEATURE_GAP = 0.55;
const REQUIREMENTS = { top: 752, height: 128, label: 'requires', labelSize: 24, icon: 56, name: 26, gap: 34 };
const CREDITS = { middle: 952, size: 26 };
const LABEL_TRACKING = 0.007;

/** The whole pixels that a part of this place and size covers. */
function box(left: number, top: number, width: number, height: number): Box {
  return { left: Math.floor(left), top: Math.floor(top), right: Math.ceil(left + width), bottom: Math.ceil(top + height) };
}

/** The text broken into lines no wider than `room`, in the font `ctx` is set to. */
function wrap(ctx: CanvasRenderingContext2D, text: string, room: number): string[] {
  const lines: string[] = [];
  for (const word of text.trim().split(/\s+/)) {
    const longer = lines.length ? `${lines[lines.length - 1]} ${word}` : word;
    if (lines.length && ctx.measureText(longer).width <= room) lines[lines.length - 1] = longer;
    else lines.push(word);
  }
  return lines;
}

/** Draws the sheet onto `canvas`. Resolves once it is complete, with where each part is; the page's fonts are awaited first. */
export async function composeBackCover(canvas: HTMLCanvasElement, parts: BackCoverParts): Promise<BackCoverLayout> {
  const { night, paper, display, sans } = printInks();
  const displayFont = (size: number) => `400 ${size}px ${display}`;
  const sansFont = (size: number, weight = 700) => `${weight} ${size}px ${sans}`;
  // Until the project has its Tagline, its name is set in the Tagline's place.
  const topLine = parts.tagline ?? parts.name;
  const written = [topLine, ...parts.features, ...parts.credits, ...parts.stack.map((tech) => tech.name)].join(' ');

  // A picture that fails to load is left out; the rest of the sheet is still drawn.
  const pictures = (addresses: (string | undefined)[]) =>
    Promise.all(addresses.map((address) => (address ? loadImage(address).catch(() => undefined) : undefined)));
  const [screenshots, icons] = await Promise.all([
    pictures(parts.screenshots.slice(0, 2)).then((loaded) => loaded.filter((picture) => picture !== undefined)),
    pictures(parts.stack.map((tech) => tech.icon)),
    document.fonts.load(displayFont(100), `${topLine} ${parts.name}`),
    document.fonts.load(sansFont(30), written),
    document.fonts.load(sansFont(30, 500), `${written} ${REQUIREMENTS.label}`),
  ]);

  canvas.width = SHEET_WIDTH;
  canvas.height = SHEET_HEIGHT;
  const ctx = canvas.getContext('2d')!;
  ctx.textBaseline = 'middle';
  const brand = parts.colours[0];
  const onBrand = inkOn(brand, night, paper);
  const backCover = box(SPINE_WIDTH, 0, SHEET_WIDTH - SPINE_WIDTH * 2, SHEET_HEIGHT);
  const layout: BackCoverLayout = { backCover, tagline: backCover, screenshots: [], requirements: [] };

  // The ground: the brand colour.
  ctx.fillStyle = brand;
  ctx.fillRect(0, 0, SHEET_WIDTH, SHEET_HEIGHT);

  // Tagline: display type, as large as fits its room on one line or two.
  {
    const { lines, size, width } = fitDisplay(ctx, topLine, TAGLINE, displayFont);
    const lineHeight = size * DISPLAY_LINE_HEIGHT;
    ctx.fillStyle = onBrand;
    for (const [i, line] of lines.entries()) {
      ctx.fillText(line, LEFT, TAGLINE.top + (i + 0.5) * lineHeight + size * OPTICAL_DROP);
    }
    layout.tagline = box(LEFT, TAGLINE.top, width, lines.length * lineHeight);
  }

  // Screenshots: square frames side by side, each with the hard offset shadow, their pixels kept square.
  ctx.imageSmoothingEnabled = false;
  for (const [i, picture] of screenshots.entries()) {
    const left = LEFT + i * (FRAME + FRAME_GAP);
    ctx.fillStyle = night;
    ctx.fillRect(left + FRAME_SHADOW, MIDDLE_TOP + FRAME_SHADOW, FRAME, FRAME);
    // The middle square of the picture fills the frame.
    const side = Math.min(picture.width, picture.height);
    ctx.drawImage(picture, (picture.width - side) / 2, (picture.height - side) / 2, side, side, left, MIDDLE_TOP, FRAME, FRAME);
    layout.screenshots.push(box(left, MIDDLE_TOP, FRAME, FRAME));
  }
  ctx.imageSmoothingEnabled = true;

  // Feature list: beside the Screenshots, or across the whole column when there are none.
  if (parts.features.length) {
    const left = LEFT + screenshots.length * (FRAME + FRAME_GAP);
    const room = { width: LEFT + WIDTH - left, height: FRAME + FRAME_SHADOW };
    // Each feature has a square bullet and hangs its further lines under its first.
    const setAt = (size: number) => {
      ctx.font = sansFont(size);
      ctx.letterSpacing = '0px';
      const indent = size * 0.9;
      const features = parts.features.map((feature) => wrap(ctx, feature, room.width - indent));
      const lines = features.reduce((sum, feature) => sum + feature.length, 0);
      const height = size * (lines * FEATURE_LINE_HEIGHT + (features.length - 1) * FEATURE_GAP);
      const width = indent + Math.max(...features.flat().map((line) => ctx.measureText(line).width));
      return { size, indent, features, height, width };
    };
    let list = setAt(screenshots.length ? FEATURE_SIZE.beside : FEATURE_SIZE.alone);
    while ((list.height > room.height || list.width > room.width) && list.size > FEATURE_SIZE.least) {
      list = setAt(list.size - 2);
    }
    const { size, indent } = list;
    ctx.fillStyle = onBrand;
    let y = MIDDLE_TOP;
    for (const feature of list.features) {
      ctx.fillRect(left, y + size * (FEATURE_LINE_HEIGHT / 2 - 0.2), size * 0.4, size * 0.4);
      for (const line of feature) {
        ctx.fillText(line, left + indent, y + (size * FEATURE_LINE_HEIGHT) / 2);
        y += size * FEATURE_LINE_HEIGHT;
      }
      y += size * FEATURE_GAP;
    }
    layout.features = box(left, MIDDLE_TOP, list.width, list.height);
  }

  // Requirements strip: a night band from Spine to Spine, the stack's icons on it in paper.
  if (parts.stack.length) {
    const middle = REQUIREMENTS.top + REQUIREMENTS.height / 2;
    ctx.fillStyle = night;
    ctx.fillRect(backCover.left, REQUIREMENTS.top, backCover.right - backCover.left, REQUIREMENTS.height);
    ctx.fillStyle = paper;
    ctx.font = sansFont(REQUIREMENTS.labelSize, 500);
    ctx.letterSpacing = `${REQUIREMENTS.labelSize * LABEL_TRACKING}px`;
    ctx.fillText(REQUIREMENTS.label, LEFT, middle);
    const start = LEFT + ctx.measureText(REQUIREMENTS.label).width + REQUIREMENTS.gap;

    // Every requirement at its full size first; all of them are scaled down together if they do not fit.
    ctx.font = sansFont(REQUIREMENTS.name);
    ctx.letterSpacing = '0px';
    const atFullSize = parts.stack.map((tech, i) => {
      const icon = icons[i];
      if (!icon) return { tech, width: ctx.measureText(tech.name).width, height: REQUIREMENTS.name };
      return { tech, icon, width: (icon.width / icon.height) * REQUIREMENTS.icon, height: REQUIREMENTS.icon };
    });
    const fullWidth =
      atFullSize.reduce((sum, item) => sum + item.width, 0) + (atFullSize.length - 1) * REQUIREMENTS.gap;
    const scale = Math.min(1, (LEFT + WIDTH - start) / fullWidth);
    ctx.font = sansFont(REQUIREMENTS.name * scale);
    let x = start;
    for (const { tech, icon, width, height } of atFullSize) {
      const [w, h] = [width * scale, height * scale];
      if (icon) ctx.drawImage(inked(icon, w, h, paper), Math.round(x), Math.round(middle - h / 2));
      else ctx.fillText(tech.name, x, middle);
      layout.requirements.push(box(x, middle - h / 2, w, h));
      x += w + REQUIREMENTS.gap * scale;
    }
    layout.requirementsStrip = box(backCover.left, REQUIREMENTS.top, backCover.right - backCover.left, REQUIREMENTS.height);
  }

  // Credits line: employer, role and period, at the foot.
  const credits = parts.credits.filter(Boolean).join('  ·  ');
  if (credits) {
    ctx.fillStyle = onBrand;
    ctx.font = sansFont(CREDITS.size, 500);
    ctx.letterSpacing = `${CREDITS.size * LABEL_TRACKING}px`;
    ctx.fillText(credits.toLowerCase(), LEFT, CREDITS.middle, WIDTH);
    const width = Math.min(WIDTH, ctx.measureText(credits.toLowerCase()).width);
    layout.credits = box(LEFT, CREDITS.middle - CREDITS.size, width, CREDITS.size * 2);
  }

  // Spines: night, with the name reading top to bottom. Each strip is seen upright from its
  // own side of the Case, so both are drawn the same way.
  for (const left of [0, SHEET_WIDTH - SPINE_WIDTH]) {
    ctx.fillStyle = night;
    ctx.fillRect(left, 0, SPINE_WIDTH, SHEET_HEIGHT);
    ctx.save();
    ctx.translate(left + SPINE_WIDTH / 2, SPINE_MARGIN);
    ctx.rotate(Math.PI / 2);
    ctx.fillStyle = paper;
    ctx.font = displayFont(SPINE_FONT_SIZE);
    ctx.letterSpacing = `${SPINE_FONT_SIZE * DISPLAY_TRACKING}px`;
    ctx.fillText(parts.name, 0, SPINE_WIDTH * OPTICAL_DROP, SHEET_HEIGHT - SPINE_MARGIN * 2);
    ctx.restore();
  }

  return layout;
}

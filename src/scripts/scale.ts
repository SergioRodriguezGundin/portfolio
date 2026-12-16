// The scale: the one factor every size on the page is multiplied by, so that a screen larger
// than a full-HD browser window shows the same composition, enlarged (see ADR 0003). It is 1 on
// any screen that is not larger than the reference both ways. The stylesheets have the same
// factor as `--u`, one design pixel (`tokens.css`).

const REFERENCE_WIDTH = 1920;
const REFERENCE_HEIGHT = 950;
/** The design system's pixel pitch, in design pixels. */
const PITCH = 8;

export const scale = () =>
  Math.max(1, Math.min(window.innerWidth / REFERENCE_WIDTH, window.innerHeight / REFERENCE_HEIGHT));

/** The scale for what is drawn on the Grid's pitch: the nearest at which the pitch is a whole pixel. */
export const pitchScale = () => Math.round(PITCH * scale()) / PITCH;

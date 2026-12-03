// Scene settings: every number the Shelf scene can be tuned with, one set per screen size.
// Positions are in scene units (a Case is 1.426 wide before `size`), angles in degrees, times in
// seconds.

export interface SceneSettings {
  camera: { posX: number; posY: number; dolly: number; fov: number };
  /** How large a Case is drawn, at most: smaller where the Shelf would not fit its share of the stage. */
  case: { size: number };
  /**
   * The row of Cases. `spacing` is the space between two spines and `gap` the room each
   * neighbour leaves the Active Case besides, in Case sizes. The whole row takes no more than
   * `fill` of the stage's width. `turnTime` is how long a Case takes to turn to face or back.
   */
  shelf: { spacing: number; gap: number; fill: number; turnTime: number };
  /**
   * The Held Case. Closed, it faces the camera: `x` and `y` are where it stands, sideways and
   * upwards from the centre of the stage, `z` where along Z, larger being nearer the camera, and
   * `heldSize` its size. Open, it is `openSize`, or smaller where the stage is narrow: its spread,
   * lid and tray, takes no more than `openFill` of the stage's width. It lies with its hinge at
   * the centre of the stage, moved `openShift` to the right. `tiltLimit` is how far a drag can
   * tilt it. The times are those of picking it up or putting it back, of opening and of closing.
   */
  held: {
    x: number;
    y: number;
    z: number;
    heldSize: number;
    openSize: number;
    openFill: number;
    openShift: number;
    tiltLimit: number;
    pickUpTime: number;
    openTime: number;
    closeTime: number;
  };
}

export interface ShelfSettings {
  desktop: SceneSettings;
  mobile: SceneSettings;
}

/** The viewport is "mobile", and the mobile set applies, below 768px wide. */
export const MOBILE_QUERY = '(max-width: 767px)';

export const shelfSettings: ShelfSettings = {
  desktop: {
    // A long lens, so the row reads flat. While the Details card stands on the right of the
    // Shelf, the camera looks right of the row, so the row stands in the part of the stage left
    // of the card.
    camera: { posX: 0.8, posY: 0.05, dolly: 8, fov: 22 },
    case: { size: 1 },
    shelf: { spacing: 0.08, gap: 0.12, fill: 0.6, turnTime: 0.55 },
    // A little to the left, clear of the Details card.
    held: { x: -0.25, y: 0, z: 0.9, heldSize: 1.16, openSize: 1.16, openFill: 0.82, openShift: 0, tiltLimit: 35, pickUpTime: 0.6, openTime: 2.3, closeTime: 1.95 },
  },
  mobile: {
    // The row above the Details card, which sits at the bottom of the screen.
    camera: { posX: 0, posY: -1.05, dolly: 9.5, fov: 24 },
    case: { size: 1 },
    shelf: { spacing: 0.08, gap: 0.1, fill: 0.9, turnTime: 0.55 },
    // In the upper part, clear of the Details card, with paper left above it and beside it to
    // press on, which puts it back.
    held: { x: 0, y: 1.05, z: 0.9, heldSize: 0.87, openSize: 0.87, openFill: 0.82, openShift: 0, tiltLimit: 35, pickUpTime: 0.6, openTime: 2.3, closeTime: 1.95 },
  },
};

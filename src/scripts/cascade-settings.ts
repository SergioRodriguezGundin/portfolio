// Scene settings: every number the Cascade scene can be tuned with, one set per screen size.
// Positions are in scene units (a Case is 1.426 wide before `size`), angles in degrees, times in
// seconds.

export interface SceneSettings {
  camera: { posX: number; posY: number; dolly: number; fov: number };
  case: { yaw: number; roll: number; size: number };
  /** The step from one Case to the next. */
  cascade: { right: number; rise: number; depth: number };
  parallax: { pushX: number; pushY: number; float: number };
  /**
   * The Held Case. Closed, it faces the camera: `x` and `y` are where it stands, sideways from
   * the centre of the pane's free part and upwards from the centre of the pane, `z` where along
   * Z, larger being nearer the camera, and `heldSize` its size, or smaller where the free part is
   * too narrow for it. Open, it is `openSize`, or smaller where the pane is narrow: its spread,
   * lid and tray, takes no more than `openFill` of the width of the pane's free part, which is
   * what the scene is not told to keep clear. It lies with its hinge at the centre of that part,
   * moved `openShift` to the right. `tiltLimit` is how far a drag can
   * tilt it. The times are those of opening, of closing and of the relief, in which it leaves by
   * the left while the next one arrives from the right.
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
    openTime: number;
    closeTime: number;
    reliefTime: number;
  };
  /**
   * The Approach: the stretch of it over which the Active Case travels from its place in the
   * Cascade to the held pose, as fractions of the whole. Before `from` it is still in its place,
   * and from `to` on it is held: short of the whole, so a scroll that stops a little before the
   * second screen still leaves the Case held, with its Details card.
   */
  approach: { from: number; to: number };
  /**
   * The Sheen. `travel` is how far its wedges turn about the Disc's centre as the pointer goes
   * from one side of the scene to the other while the Case is open, in degrees, and `strength`
   * how bright the wedges are: 0 is none.
   */
  sheen: { travel: number; strength: number };
}

export interface CascadeSettings {
  desktop: SceneSettings;
  mobile: SceneSettings;
}

/** The viewport is "mobile", and the mobile set applies, below 768px wide. */
export const MOBILE_QUERY = '(max-width: 767px)';

export const cascadeSettings: CascadeSettings = {
  desktop: {
    camera: { posX: 0.7, posY: 0, dolly: 3.55, fov: 51 },
    case: { yaw: -21, roll: -1, size: 1.3 },
    cascade: { right: 0.86, rise: 0.06, depth: 1 },
    parallax: { pushX: 12.5, pushY: 4, float: 0.01 },
    // Closed, a little left of the middle of the free part, between the Index and the Details
    // card, and a little above the middle of the pane. Open, its hinge is a little right of the
    // middle of the free part: the lid slants towards the camera and is drawn larger than the
    // tray, so with the hinge in the middle the Case would be seen left of it.
    held: { x: -0.11, y: 0.07, z: 0.9, heldSize: 0.9, openSize: 0.92, openFill: 0.79, openShift: 0.09, tiltLimit: 35, openTime: 2.3, closeTime: 1.95, reliefTime: 0.8 },
    approach: { from: 0.01, to: 0.9 },
    sheen: { travel: 2, strength: 0.62 },
  },
  mobile: {
    camera: { posX: 0.25, posY: -0.55, dolly: 3.9, fov: 56 },
    case: { yaw: -26, roll: -4, size: 1.28 },
    cascade: { right: 0.38, rise: 0.3, depth: 1.08 },
    parallax: { pushX: 2, pushY: 2, float: 0.01 },
    // In the upper half, between the Index's row at the top and the Details card, which has the lower one.
    held: { x: 0, y: 0.64, z: 0.9, heldSize: 0.76, openSize: 0.76, openFill: 0.82, openShift: 0, tiltLimit: 35, openTime: 2.3, closeTime: 1.95, reliefTime: 0.8 },
    approach: { from: 0, to: 0.9 },
    sheen: { travel: 30, strength: 0.62 },
  },
};

/**
 * Each project's seed, by its title: where its Disc stickers sit on the Disc face, and at what
 * angle, is worked out from it. The same seed always gives the same Disc.
 */
export const discStickerSeeds: Record<string, number> = {
  Fanship: 1,
  Celonis: 2,
  Dixper: 3,
  'La Liga Fantasy': 4,
  Bankinter: 5,
  Dreamfit: 6,
};

// Scene settings: every number the Cascade scene can be tuned with, one set per screen size.
// Positions are in scene units (a Case is 1.426 wide before `size`), angles in degrees.

export interface SceneSettings {
  camera: { posX: number; posY: number; dolly: number; fov: number };
  case: { yaw: number; roll: number; size: number };
  /** The step from one Case to the next. */
  cascade: { right: number; rise: number; depth: number };
  parallax: { pushX: number; pushY: number; float: number };
}

export interface CascadeSettings {
  desktop: SceneSettings;
  mobile: SceneSettings;
}

/** The viewport is "mobile", and the mobile set applies, below 768px wide. */
export const MOBILE_QUERY = '(max-width: 767px)';

export const cascadeSettings: CascadeSettings = {
  desktop: {
    camera: { posX: 0.45, posY: 0.1, dolly: 3.25, fov: 50 },
    case: { yaw: 37, roll: 1, size: 1.1 },
    cascade: { right: -0.86, rise: 0.06, depth: 1.03 },
    parallax: { pushX: 6.9, pushY: 4, float: 0.01 },
  },
  mobile: {
    camera: { posX: -0.25, posY: -0.55, dolly: 3.9, fov: 56 },
    case: { yaw: 26, roll: 4, size: 1.28 },
    cascade: { right: -0.38, rise: 0.3, depth: 1.08 },
    parallax: { pushX: 2, pushY: 2, float: 0.01 },
  },
};

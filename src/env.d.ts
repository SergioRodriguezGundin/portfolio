/// <reference path="../.astro/types.d.ts" />
/// <reference types="astro/client" />

interface ImportMetaEnv {
  /** The share of its pixels the Cascade's scene is drawn with; unset on the site, where it is whole. */
  readonly PUBLIC_CASCADE_PIXEL_SHARE?: string;
}

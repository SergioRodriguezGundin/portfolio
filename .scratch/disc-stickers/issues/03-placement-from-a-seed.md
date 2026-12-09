# 03: The Disc stickers are placed from a seed

**What to build:** Where each Disc sticker sits, and at what angle, is worked out from a seed kept per project, so each Disc looks stuck on by hand and looks the same on every visit.

See the spec: `.scratch/disc-stickers/spec.md`. The look to aim for is `screenshots/reference-disc.webp`, with far fewer pieces.

**Blocked by:** 02 (The Held Case's Disc carries its project's ideas on Pass Disc stickers).

**Status:** ready-for-human

- [x] Each project has a seed. The same seed gives the same places and angles, on every load and on every machine.
- [x] Two different seeds give visibly different Discs.
- [x] Every Disc sticker lies wholly on the Disc face: none covers the Clear ring, and none reaches the silver rim or the Disc's edge.
- [x] No two Disc stickers overlap, by their die-cut outlines and not by their bounding boxes.
- [x] Each sits at its own angle, and the angles are spread over the whole turn, not only near upright.
- [x] The Disc stickers with words keep their size from ticket 02: the placement does not shrink them to make them fit.
- [x] The placement is a function of the seed, the outlines and the Disc face's size, with unit tests for the three rules above over many seeds.
- [x] Screenshots of the six projects' open Cases are saved in `.scratch/disc-stickers/screenshots/`.
- [ ] `pnpm check` passes.

## Comments

**2026-12-09, implementation (branch `disc-stickers-seed`):**
- The placement is `placeDiscStickers(seed, outlines, face)` in `src/scripts/disc-sticker-placement.ts`. It tries places drawn from the seed's stream until each Disc sticker fits: somewhere round the Disc, square to its edge one of four ways, tilted up to 20 degrees, at an angle at least 10 degrees from any other's. If one cannot be placed, the Disc starts again, further along the same stream. The unit tests are `tests/e2e/disc-sticker-placement.spec.ts`: Playwright tests with no page, over 200 seeds, with three Passes and with five outlines, one of them not convex.
- The seeds are in `cascade-settings.ts` (`discStickerSeeds`, by project title), 1 to 6 for now. Ticket 06 puts them in the panel.
- The words may read in any direction, upside down included, as the spec allows.
- Screenshots: `screenshots/seed-<project>.png`, desktop.
- Locally the Held Case's mobile tests and its desktop drag test fail on `v2.0` too, without this change. CI decides `pnpm check`.
- After review: if the outlines cannot all fit, the placement throws after 50 restarts instead of looping for ever (ticket 04's larger templates could hit this). A project with no seed gets no Disc stickers rather than another project's.
- Not covered: bit-identical `Math.cos`/`sin` across JS engines. A place right on a limit could be accepted on one engine and refused on another. Relative to the line out from the Disc's centre, a Pass points one of four ways, within 20 degrees: at its size it fits no other way.

# 03: The Disc stickers are placed from a seed

**What to build:** Where each Disc sticker sits, and at what angle, is worked out from a seed kept per project, so each Disc looks stuck on by hand and looks the same on every visit.

See the spec: `.scratch/disc-stickers/spec.md`. The look to aim for is `screenshots/reference-disc.webp`, with far fewer pieces.

**Blocked by:** 02 (The Held Case's Disc carries its project's ideas on Pass Disc stickers).

**Status:** ready-for-agent

- [ ] Each project has a seed. The same seed gives the same places and angles, on every load and on every machine.
- [ ] Two different seeds give visibly different Discs.
- [ ] Every Disc sticker lies wholly on the Disc face: none covers the Clear ring, and none reaches the silver rim or the Disc's edge.
- [ ] No two Disc stickers overlap, by their die-cut outlines and not by their bounding boxes.
- [ ] Each sits at its own angle, and the angles are spread over the whole turn, not only near upright.
- [ ] The Disc stickers with words keep their size from ticket 02: the placement does not shrink them to make them fit.
- [ ] The placement is a function of the seed, the outlines and the Disc face's size, with unit tests for the three rules above over many seeds.
- [ ] Screenshots of the six projects' open Cases are saved in `.scratch/disc-stickers/screenshots/`.
- [ ] `pnpm check` passes.

## Comments

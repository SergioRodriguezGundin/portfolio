# 02: The Marquee

**What to build:** A strip above the Shelf with each project's period and, under it, its name in large type. It slides to centre the Active Case's project and dims the others, and its items choose the Active Case too.

See the spec: `.scratch/journey-shelf/spec.md`.

Blocked by: 01

**Status:** ready-for-agent

- [ ] The Marquee is above the Shelf, with one item per project in the Shelf's order: the project's `period` in the `label` style and, under it, its `title` in large type.
- [ ] It is real HTML over the stage, not text drawn in the scene.
- [ ] The Active Case's item is lit. The other five are dimmed, period and name together.
- [ ] The strip slides so the Active Case's item is centred. It overflows the stage and is cut by its edges.
- [ ] It does not loop: with Fanship active there is nothing to its left, with Dreamfit active nothing to its right.
- [ ] Hovering, clicking or focusing an item makes its Case the Active Case. While a Case is held, the items do nothing.
- [ ] Each project's name and period are announced once to assistive technology, not once in the Marquee and again in the Details card's hidden entries. Report what was chosen.
- [ ] The first time Journey arrives after its Passage, the Marquee's items wipe in with `sp-wipe-in`, period then name, staggered. On later returns they are in place.
- [ ] Without 3D or with reduced motion there is no Marquee: the flat list is as today.
- [ ] Playwright covers: six items in order; the lit item follows the Active Case; hovering, clicking and focusing an item change the Active Case; nothing changes with a Held Case; the wipe happens once; reduced motion.
- [ ] `pnpm check` passes.
- [ ] Screenshots at 1280 x 800 and 375 x 812, with the first, a middle and the last Case active, are left in `.scratch/journey-shelf/screenshots/`.

## Comments

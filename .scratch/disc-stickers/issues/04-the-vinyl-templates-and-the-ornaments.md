# 04: Portal, Window and Banner Disc stickers, and the ornaments

**What to build:** A Disc's ideas are no longer all on Pass Disc stickers: the seed picks a template for each from Portal, Window, Pass and Banner, and adds small ornaments without words up to five Disc stickers in all.

See the spec: `.scratch/disc-stickers/spec.md`. Outlines and layers are `come_to_the_open_side`, `open_source` and `qwencito` in `.scratch/disc-stickers/stickers-threejs.json`; the photos are `screenshots/pegatinas1.jpg` and `pegatinas2.jpg`.

**Blocked by:** 03 (The Disc stickers are placed from a seed).

**Status:** ready-for-agent

- [x] Portal, Window and Banner are our own drawings on the outlines in the JSON, with no emblem, logo or words from the photos. Banner has no hand lettering: its words are in the design system's type.
- [x] Each template takes any idea of one to four words and 24 characters and keeps it readable, on one line or two.
- [x] Each template is drawn in the project's third-party brand colours with paper and night, and reads well for a project with one brand colour.
- [x] Two or three ornament templates exist, without words and small: a four-point star, a lightning bolt, an orbit with a dot.
- [x] The seed picks the template of each idea and the ornaments. No template is used twice on one Disc.
- [x] A Disc has five Disc stickers at most: its ideas, plus ornaments up to five.
- [x] The placement rules of ticket 03 hold for every outline, and its unit tests cover them.
- [x] Screenshots of the six projects' open Cases are saved in `.scratch/disc-stickers/screenshots/`.
- [ ] `pnpm check` passes.

## Comments

**2026-12-09, implementation (branch `disc-stickers-templates`):**
- The templates' outlines and sizes, and the choice from the seed, are in `src/scripts/disc-sticker-templates.ts` (`chooseDiscStickers(seed, ideas)`, `SHAPES`). Portal, Window and Banner are cut along the paths in `stickers-threejs.json`, their curves drawn as chords; the vinyl is filled along that same polygon and every drawing is clipped to it, so the outline the placement checks is exactly what is printed. The drawings in `disc-stickers.ts` are ours: a door ajar with orbits and a dashed path (Portal), a window with a title bar inside crossed orbits (Window), a slanted brush band with sparks and an underline (Banner). No emblem, logo or words from the photos.
- The choice has its own stream from the seed, apart from the placement's. The ideas take templates with words in a shuffled order, then ornaments are added up to five, none twice. A project with one idea gets three ornaments, four Disc stickers in all, as there are only three ornaments.
- Words: one line or two for every template (the Pass allowed three before). On Banner the words are paper or night, whichever reads better on the band: paper on Fanship's blue, night on the bright colours.
- Readability is checked as the words' size on the 1024 px image, 24 px at least (about 8 px on screen with the Disc about 330 px across), over the six projects' ideas plus `Internationalisation` and `Apps for fans everywhere` (four words, 24 characters). The six projects' ideas all come out at 28 or more (about 9 px). `Internationalisation`, a long word that cannot be broken, comes near 24 on Window and Pass. Not measured: a single word of more than 20 letters, which would come out smaller. Whether 8 to 9 px reads well enough beside the Details card is Sergio's call; Banner sets its words smallest of the four.
- Unit tests: `tests/e2e/disc-sticker-templates.spec.ts` (the choice), and `disc-sticker-placement.spec.ts` now also places the real Disc that each of 200 seeds gives for one, two and three ideas. `disc-stickers.spec.ts` counts the pieces of a Disc (five for three ideas, four for one) and checks each template alone for colours and word size. `composeDiscSticker` (one Disc sticker alone) and the value `composeDiscStickers` now resolves with exist for these tests.
- The orbit ornament has a small star at its centre as well as its dot: without it, it read as an eye. The Pass's word box is a little wider (0.84 of its width, was 0.82), so a long word stays readable.
- Screenshots: `screenshots/templates-<project>.png`, desktop 1600 by 1000.
- Locally the Held Case's mobile tests and its desktop drag test fail, as they did on `v2.0` for ticket 03. CI decides `pnpm check`.
- Not done here: Flames and foil (ticket 05).

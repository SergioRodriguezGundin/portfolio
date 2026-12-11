# 05: Celonis's Cover illustration and Screenshots

**What to build:** Celonis's Cover illustration and its two Screenshots, in the style accepted with La Liga Fantasy.

See the spec: `.scratch/case-print/spec.md`.

**Blocked by:** 02 and 03, and Sergio accepting the style there. Needs the source pictures from Sergio.

**Status:** needs-triage

- [x] Sergio supplies the picture: a city of towers seen from above, a monorail curving through it on a viaduct, in the manner of a city builder. No recognisable person, crest, logo or existing game character.
- [x] The picture is composed for the Cover's illustration panel, 960 x 572.
- [x] The brand colour is close to paper in lightness: night carries the figure on the paper ground and the brand colour is its mid-tone.
- [x] Two real screens of Celonis from Sergio, for the Screenshots: each with a square of 320 a side or more worth showing.
- [x] The agent has checked the Cover's source for a recognisable person, crest or logo, and the two Screenshots for a real person, crest, third-party mark or private data, and reported what it found.
- [x] The Cover's source picture is saved in the repo.
- [x] The script of 01 turns the Cover's source into a PNG under `public/images/celonis/`, in `#59fe4d`, night and paper.
- [x] The two Screenshots are cropped to squares under the same folder, not dithered.
- [x] `celonis.json` points at the illustration and the two Screenshots.
- [x] Screenshots of the Case in the Cascade, held, and turned to its back are saved in `.scratch/case-print/screenshots/`.
- [ ] `pnpm check` passes.

## Comments

**Agent, 2026-12-09:** Sergio gave a whole Cover drawn after SimCity's, in the design system's colours, as the picture to base this one on: `.scratch/case-print/references/celonis-simcity.webp`. `scripts/dither/sources/celonis-cover.png` is a band of it in the panel's shape, 1254 x 747 from 400 down, its ultramarine turned to night and its green to `#59fe4d`: night draws the city, the brand colour is its sky and mid-tone. `node .scratch/case-print/recolour.mjs` makes the source and `pnpm dither scripts/dither/sources/celonis-cover.png "#59fe4d" public/images/celonis/cover-illustration.png` writes the picture; `celonis.json` points at it.

- No person, text, crest or logo. The reference fills its whole square with no band left for the title, and its detail is fine: at 240 x 143 the far towers turn to noise and the monorail is what reads. A picture with fewer, larger buildings would print cleaner.
- The spec says a Cover illustration takes a genre, never a specific game's cover. This one is drawn after a specific game's: reported to Sergio.
- Seen as the composed Cover in the browser. Not seen held, no screenshots saved, and the two Screenshots still need their pictures.

**Sergio, 2026-12-09:** The rule is changed: a Cover illustration may be drawn after a specific game's cover, as long as it reproduces none of its artwork, title, logo or characters. See the spec.

**Sergio, 2026-12-10:** The rule is changed: a Screenshot is a real screen of the product, in its own colours and not dithered. Sergio will pass two of Celonis's. See the spec.

**Agent, 2026-12-10:** Celonis has its two Screenshots, cut from the two screens Sergio gave: the top of celonis.com, with the logo and the dotted globe (`screenshot-1`), and the "Make your processes work" block (`screenshot-2`). `node .scratch/case-print/crop-screens.mjs <folder>` cuts them, each a square saved at 640 a side; its table says which square of which screen.

- Both are of the public website, not of the product Sergio worked on. No person: the two photographs of the first screen are cut out.
- `screenshots/cascade-celonis.png`, `held-celonis.png` and `held-back-celonis.png` are the Case in the Cascade, held and turned to its back, with them.
- `pnpm check` is left to CI.

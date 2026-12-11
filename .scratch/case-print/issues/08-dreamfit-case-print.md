# 08: Dreamfit's Cover illustration and Screenshots

**What to build:** Dreamfit's Cover illustration and its two Screenshots, in the style accepted with La Liga Fantasy.

See the spec: `.scratch/case-print/spec.md`.

**Blocked by:** 02 and 03, and Sergio accepting the style there. Needs the source pictures from Sergio.

**Status:** needs-triage

- [x] Sergio supplies the picture: a boxer in his guard, gloves up, the ring's ropes behind him, in the manner of a boxing game. No recognisable person, crest, logo or existing game character.
- [x] The picture is composed for the Cover's illustration panel, 960 x 572.
- [x] Two real screens of Dreamfit from Sergio, for the Screenshots: each with a square of 320 a side or more worth showing.
- [x] The agent has checked the Cover's source for a recognisable person, crest or logo, and the two Screenshots for a real person, crest, third-party mark or private data, and reported what it found.
- [x] The Cover's source picture is saved in the repo.
- [x] The script of 01 turns the Cover's source into a PNG under `public/images/dreamfit/`, in `#84bd00`, night and paper.
- [x] The two Screenshots are cropped to squares under the same folder, not dithered.
- [x] `dreamfit.json` points at the illustration and the two Screenshots.
- [x] Screenshots of the Case in the Cascade, held, and turned to its back are saved in `.scratch/case-print/screenshots/`.
- [ ] `pnpm check` passes.

## Comments

**Agent, 2026-12-09:** Sergio gave a whole Cover drawn after Knockout Kings 2000's, in the design system's colours, as the picture to base this one on: `.scratch/case-print/references/dreamfit-knockout-kings-2000.png`. `scripts/dither/sources/dreamfit-cover.png` is a band of it in the panel's shape, 1254 x 747 from 250 down, its ultramarine turned to `#84bd00` and its green to paper: the boxer is in the brand colour and paper against the night of the ring. With the ultramarine turned to night, as for Celonis and Dixper, his head was lost against the night behind it. `node .scratch/case-print/recolour.mjs` makes the source and `pnpm dither scripts/dither/sources/dreamfit-cover.png "#84bd00" public/images/dreamfit/cover-illustration.png` writes the picture; `dreamfit.json` points at it.

- No text, crest or logo on the gloves or the trunks. The boxer has a realistic face and it is large in the panel. The agent cannot tell whether it is a real boxer's; the covers of that game showed real ones, so Sergio should confirm the face is nobody's. The crop loses the pixel-field at the foot of the reference, and a sliver of the reference's top band shows as a line of paper at the top of the panel.
- The spec says a Cover illustration takes a genre, never a specific game's cover. This one is drawn after a specific game's: reported to Sergio.
- Seen as the composed Cover in the browser. Not seen held, no screenshots saved, and the two Screenshots still need their pictures.

**Sergio, 2026-12-09:** The rule is changed: a Cover illustration may be drawn after a specific game's cover, as long as it reproduces none of its artwork, title, logo or characters. See the spec.

**Sergio, 2026-12-10:** The rule is changed: a Screenshot is a real screen of the product, in its own colours and not dithered. Sergio will pass two of Dreamfit's. See the spec.

**Agent, 2026-12-10:** Dreamfit has its two Screenshots, cut from the two screens Sergio gave: the top of dreamfit.es, "Bienvenido a casa" (`screenshot-1`), and its Rendimiento and Empieza a entrenar tiles (`screenshot-2`). `node .scratch/case-print/crop-screens.mjs <folder>` cuts them, each a square saved at 640 a side; its table says which square of which screen.

- Both are the site's own photographs of people training, faces included: a woman in the first, three people in the second. Reported to Sergio.
- `screenshots/cascade-dreamfit.png`, `held-dreamfit.png` and `held-back-dreamfit.png` are the Case in the Cascade, held and turned to its back, with them.
- `pnpm check` is left to CI.

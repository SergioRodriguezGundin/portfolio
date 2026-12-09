# 08: Dreamfit's Cover illustration and Screenshots

**What to build:** Dreamfit's Cover illustration and its two Screenshots, in the style accepted with La Liga Fantasy.

See the spec: `.scratch/case-print/spec.md`.

**Blocked by:** 02 and 03, and Sergio accepting the style there. Needs the source pictures from Sergio.

**Status:** needs-triage

- [x] Sergio supplies the picture: a boxer in his guard, gloves up, the ring's ropes behind him, in the manner of a boxing game. No recognisable person, crest, logo or existing game character.
- [x] The picture is composed for the Cover's illustration panel, 960 x 572.
- [ ] Two more pictures of the same scene from Sergio, as other moments of the same game, for the Screenshots.
- [ ] The agent has checked the three sources for a recognisable person, crest or logo and reported what it found.
- [ ] The three source pictures are saved in the repo.
- [ ] The script of 01 turns them into PNGs under `public/images/dreamfit/`, in `#84bd00`, night and paper.
- [ ] `dreamfit.json` points at the illustration and the two Screenshots.
- [ ] Screenshots of the Case in the Cascade, held, and turned to its back are saved in `.scratch/case-print/screenshots/`.
- [ ] `pnpm check` passes.

## Comments

**Agent, 2026-12-09:** Sergio gave a whole Cover drawn after Knockout Kings 2000's, in the design system's colours, as the picture to base this one on: `.scratch/case-print/references/dreamfit-knockout-kings-2000.png`. `scripts/dither/sources/dreamfit-cover.png` is a band of it in the panel's shape, 1254 x 747 from 250 down, its ultramarine turned to `#84bd00` and its green to paper: the boxer is in the brand colour and paper against the night of the ring. With the ultramarine turned to night, as for Celonis and Dixper, his head was lost against the night behind it. `node .scratch/case-print/recolour.mjs` makes the source and `pnpm dither scripts/dither/sources/dreamfit-cover.png "#84bd00" public/images/dreamfit/cover-illustration.png` writes the picture; `dreamfit.json` points at it.

- No text, crest or logo on the gloves or the trunks. The boxer has a realistic face and it is large in the panel. The agent cannot tell whether it is a real boxer's; the covers of that game showed real ones, so Sergio should confirm the face is nobody's. The crop loses the pixel-field at the foot of the reference, and a sliver of the reference's top band shows as a line of paper at the top of the panel.
- The spec says a Cover illustration takes a genre, never a specific game's cover. This one is drawn after a specific game's: reported to Sergio.
- Seen as the composed Cover in the browser. Not seen held, no screenshots saved, and the two Screenshots still need their pictures.

**Sergio, 2026-12-09:** The rule is changed: a Cover illustration may be drawn after a specific game's cover, as long as it reproduces none of its artwork, title, logo or characters. See the spec.

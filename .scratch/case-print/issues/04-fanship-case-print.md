# 04: Fanship's Cover illustration and Screenshots

**What to build:** Fanship's Cover illustration and its two Screenshots, in the style accepted with La Liga Fantasy.

See the spec: `.scratch/case-print/spec.md`.

**Blocked by:** 02 and 03, and Sergio accepting the style there. Needs the source pictures from Sergio.

**Status:** needs-info

- [x] Sergio supplies the picture: an armoured giant with a gun seen from below, in the manner of a first-person shooter. No recognisable person, crest, logo or existing game character.
- [x] The picture is composed for the Cover's illustration panel, 960 x 572.
- [ ] Two more pictures of the same scene from Sergio, as other moments of the same game, for the Screenshots.
- [ ] The agent has checked the three sources for a recognisable person, crest or logo and reported what it found.
- [ ] The three source pictures are saved in the repo.
- [ ] The script of 01 turns them into PNGs under `public/images/fanship/`, in `#385b8f`, night and paper.
- [ ] `fanship.json` points at the illustration and the two Screenshots.
- [ ] Screenshots of the Case in the Cascade, held, and turned to its back are saved in `.scratch/case-print/screenshots/`.
- [ ] `pnpm check` passes.

## Comments

**Agent, 2026-12-09:** Sergio gave a whole Cover drawn after Quake II's, in the design system's colours, as the picture to base this one on: `.scratch/case-print/references/fanship-quake-ii.png`. `scripts/dither/sources/fanship-cover.png` is a band of it in the panel's shape, 1254 x 747 from 225 down, its ultramarine turned to `#385b8f` and its green to paper: the giant is in the brand colour on the paper ground, with the night of the reference's sky and pixel-field. `node .scratch/case-print/recolour.mjs` makes the source and `pnpm dither scripts/dither/sources/fanship-cover.png "#385b8f" public/images/fanship/cover-illustration.png` writes the picture; `fanship.json` points at it.

- No person, text, crest or logo. The giant is an armoured figure with no face; whether it is too close to the figure on Quake II's own cover is Sergio's to judge.
- The spec says a Cover illustration takes a genre, never a specific game's cover. This one is drawn after a specific game's: reported to Sergio.
- Seen as the composed Cover in the browser. Not seen held, no screenshots saved, and the two Screenshots still need their pictures.

**Sergio, 2026-12-09:** The rule is changed: a Cover illustration may be drawn after a specific game's cover, as long as it reproduces none of its artwork, title, logo or characters. See the spec.

**Agent, 2026-12-10:** The Cover illustration is seen on the Case in the Cascade, held and turned to its back: `screenshots/cascade-fanship.png`, `held-fanship.png` and `held-back-fanship.png`, made with `node .scratch/case-print/shoot.mjs <dev server url> fanship 0` (it serves 05 to 08 too, with each project's place in the Cascade). The giant reads in both at the Case's size, sharp through the Glass.

- Waiting on Sergio: the two pictures for the Screenshots, two other moments of the same game, square. None is in the repo, and two crops of the Cover's own picture would not be other moments, so none was made. Each is dithered with `pnpm dither <source> "#385b8f" public/images/fanship/screenshot-1.png --size 80x80` and listed in `fanship.json` under `screenshots`.
- So the Back cover in `held-back-fanship.png` has no Screenshots: its Feature list takes the whole width, with one milestone, and most of the sheet is bare brand colour. To be shot again once they are in.
- Supabase and Spine still have no icon: the Requirements strip prints their names.
- `pnpm check` is left to CI.

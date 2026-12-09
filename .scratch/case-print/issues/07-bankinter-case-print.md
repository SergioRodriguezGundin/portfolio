# 07: Bankinter's Cover illustration and Screenshots

**What to build:** Bankinter's Cover illustration and its two Screenshots, in the style accepted with La Liga Fantasy.

See the spec: `.scratch/case-print/spec.md`.

**Blocked by:** 02 and 03, and Sergio accepting the style there. Needs the source pictures from Sergio.

**Status:** needs-triage

- [x] Sergio supplies the picture: a top hat, two dice and banknotes on a board of squares running to the horizon, in the manner of a property board game. No recognisable person, crest, logo or existing game character.
- [x] The picture is composed for the Cover's illustration panel, 960 x 572.
- [ ] Two more pictures of the same scene from Sergio, as other moments of the same game, for the Screenshots.
- [ ] The agent has checked the three sources for a recognisable person, crest or logo and reported what it found.
- [ ] The three source pictures are saved in the repo.
- [ ] The script of 01 turns them into PNGs under `public/images/bankinter/`, in `#ff821c`, night and paper.
- [ ] `bankinter.json` points at the illustration and the two Screenshots.
- [ ] Screenshots of the Case in the Cascade, held, and turned to its back are saved in `.scratch/case-print/screenshots/`.
- [ ] `pnpm check` passes.

## Comments

**Agent, 2026-12-09:** Sergio gave a whole Cover drawn after Monopoly's, in the design system's colours, as the picture to base this one on: `.scratch/case-print/references/bankinter-monopoly.png`. `scripts/dither/sources/bankinter-cover.png` is a band of it in the panel's shape, 1254 x 747 from 400 down, its ultramarine turned to night and its green to `#ff821c`: the hat is night, the board's squares and the banknotes the brand colour. Turning the ultramarine to the brand colour and the green to paper, as for Fanship, left the hat pale and the banknotes as bare outlines. `node .scratch/case-print/recolour.mjs` makes the source and `pnpm dither scripts/dither/sources/bankinter-cover.png "#ff821c" public/images/bankinter/cover-illustration.png` writes the picture; `bankinter.json` points at it.

- No person, text, crest or logo. A top hat, dice, banknotes and a board of coloured squares together are Monopoly's own imagery, the top hat being one of its tokens: whether that is too close is Sergio's to judge.
- The spec says a Cover illustration takes a genre, never a specific game's cover. This one is drawn after a specific game's: reported to Sergio.
- Seen as the composed Cover in the browser. Not seen held, no screenshots saved, and the two Screenshots still need their pictures.

**Sergio, 2026-12-09:** The rule is changed: a Cover illustration may be drawn after a specific game's cover, as long as it reproduces none of its artwork, title, logo or characters. See the spec.

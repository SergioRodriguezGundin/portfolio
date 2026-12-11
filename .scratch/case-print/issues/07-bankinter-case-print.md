# 07: Bankinter's Cover illustration and Screenshots

**What to build:** Bankinter's Cover illustration and its two Screenshots, in the style accepted with La Liga Fantasy.

See the spec: `.scratch/case-print/spec.md`.

**Blocked by:** 02 and 03, and Sergio accepting the style there. Needs the source pictures from Sergio.

**Status:** needs-triage

- [x] Sergio supplies the picture: a top hat, two dice and banknotes on a board of squares running to the horizon, in the manner of a property board game. No recognisable person, crest, logo or existing game character.
- [x] The picture is composed for the Cover's illustration panel, 960 x 572.
- [x] Two real screens of Bankinter from Sergio, for the Screenshots: each with a square of 320 a side or more worth showing.
- [x] The agent has checked the Cover's source for a recognisable person, crest or logo, and the two Screenshots for a real person, crest, third-party mark or private data, and reported what it found.
- [x] The Cover's source picture is saved in the repo.
- [x] The script of 01 turns the Cover's source into a PNG under `public/images/bankinter/`, in `#ff821c`, night and paper.
- [x] The two Screenshots are cropped to squares under the same folder, not dithered.
- [x] `bankinter.json` points at the illustration and the two Screenshots.
- [x] Screenshots of the Case in the Cascade, held, and turned to its back are saved in `.scratch/case-print/screenshots/`.
- [ ] `pnpm check` passes.

## Comments

**Agent, 2026-12-09:** Sergio gave a whole Cover drawn after Monopoly's, in the design system's colours, as the picture to base this one on: `.scratch/case-print/references/bankinter-monopoly.png`. `scripts/dither/sources/bankinter-cover.png` is a band of it in the panel's shape, 1254 x 747 from 400 down, its ultramarine turned to night and its green to `#ff821c`: the hat is night, the board's squares and the banknotes the brand colour. Turning the ultramarine to the brand colour and the green to paper, as for Fanship, left the hat pale and the banknotes as bare outlines. `node .scratch/case-print/recolour.mjs` makes the source and `pnpm dither scripts/dither/sources/bankinter-cover.png "#ff821c" public/images/bankinter/cover-illustration.png` writes the picture; `bankinter.json` points at it.

- No person, text, crest or logo. A top hat, dice, banknotes and a board of coloured squares together are Monopoly's own imagery, the top hat being one of its tokens: whether that is too close is Sergio's to judge.
- The spec says a Cover illustration takes a genre, never a specific game's cover. This one is drawn after a specific game's: reported to Sergio.
- Seen as the composed Cover in the browser. Not seen held, no screenshots saved, and the two Screenshots still need their pictures.

**Sergio, 2026-12-09:** The rule is changed: a Cover illustration may be drawn after a specific game's cover, as long as it reproduces none of its artwork, title, logo or characters. See the spec.

**Sergio, 2026-12-10:** The rule is changed: a Screenshot is a real screen of the product, in its own colours and not dithered. Sergio will pass two of Bankinter's. See the spec.

**Agent, 2026-12-10:** Bankinter has its two Screenshots, cut from the two screens Sergio gave: the Digital Account page of bankinter.com (`screenshot-1`) and the monthly instalment card of bankintercard's car loan simulator (`screenshot-2`). `node .scratch/case-print/crop-screens.mjs <folder>` cuts them, each a square saved at 640 a side; its table says which square of which screen.

- The man of the car loan page is cut out. The first has a small figure on a staircase behind the text, not recognisable. The figures of the second are the public simulator's example, not anyone's data. The first carries an offer dated 16/12/2026, which will read as old.
- `screenshots/cascade-bankinter.png`, `held-bankinter.png` and `held-back-bankinter.png` are the Case in the Cascade, held and turned to its back, with them.
- `pnpm check` is left to CI.

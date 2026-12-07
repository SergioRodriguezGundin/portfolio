# 08: The open Case lies beside the Details card, which stays where it is

**What to build:** On a wide screen the Details card no longer moves when the Held Case is opened. The open Case, lid and tray, lies whole in what is left of the stage to the card's left, in the middle of it. This takes the place of what the spec says of the open pose: the hinge at the centre of the stage and the Details card in a column on the left, over the lid.

See the spec: `.scratch/held-case/spec.md` and the glossary (Held Case, Details card, Tray).

**Status:** ready-for-human

- [x] The Details card is in its column on the right in the Cascade, with a Case held and with it open, and does not move between them.
- [x] The open Case is whole on screen to the left of the Details card: nothing of it is under the card or past the stage's edge.
- [x] It follows the window: the card's width changes with it, and the Case takes what is left.
- [x] The closed Held Case stands where it stood.
- [x] Below 768px nothing changes.
- [x] Screenshots before and after.

Out of scope: the inside of the lid, a plain grey sheet that the Details card used to cover and is now in full view.

## Comments

**2026-12-07, agent.** Agreed with Sergio by grilling. Branch `open-case-left`, from `v2.0`.

- The scene has a new instruction, `keepClear`: the share of the stage's width, from its right edge, that the open Case lies clear of. The hinge goes to the middle of what is left, and `openFill` is now a share of that part, not of the whole stage. The scene still knows nothing of the Details card.
- `journey.ts` measures the card against the stage, and again whenever the stage changes size, and tells the scene. Below 768px it says 0, so the narrow screen is as it was.
- The card's slide to the left and its `data-open` are gone.
- `openShift` is 0.09 on desktop, where it was 0: the lid slants towards the camera and is drawn larger than the tray, so with the hinge in the middle the Case was seen left of the middle (10 px from the stage's edge at 1280 wide).

Measured in desktop Chrome, the box around the open Case and the card's left edge, in pixels: at 1280 x 800, 47 to 809 with the card at 848; at 1920 x 1080, 99 to 1380 with the card at 1488; at 900 x 700, 48 to 527 with the card at 546. The Case is smaller than it was: at 1280 wide it was 933 px across and is 762.

Tests changed in `tests/e2e/held-case.spec.ts`: the one that had the card on the left now has it stay on the right with the Case whole beside it, and the point pressed on the open Case's tray moved from 0.62 to 0.45 of the width. They were not run here; `pnpm check` is left to CI.

Seen and not touched: at 900 x 700 the Details card is taller than the stage (it runs from 45 px above it to 45 px below), as it was before this change.

Screenshots in `.scratch/held-case/screenshots/`: `06-open-beside-card-before.png` and `-after.png` at 1280 x 800, `-after-1920.png`, `-after-900.png`.

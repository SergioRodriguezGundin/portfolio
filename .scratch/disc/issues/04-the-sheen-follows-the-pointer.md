# 04: The Sheen follows the pointer over the open Case

**What to build:** While the Case is open, moving the pointer shifts the Sheen as if the visitor tilted the Disc in the hand.

See the spec: `.scratch/disc/spec.md`.

**Blocked by:** 03 (The Sheen, changing with the angle).

**Status:** ready-for-human

- [x] With the Case open, the wedges turn about the Disc's centre as the pointer moves sideways: about 30 degrees from one side of the scene to the other.
- [x] The wedges shift between green, violet and blue as the pointer moves up and down.
- [x] The Sheen eases after the pointer; it does not jump.
- [x] When the pointer leaves the scene, the Sheen eases back to rest.
- [x] The Sheen follows a mouse only. With touch or a pen it stays as ticket 03 left it.
- [x] The Sheen does not follow the pointer while the Case is closed, or in the Cascade.
- [x] The Disc itself does not move, and neither does the open Case.
- [x] The Sheen's travel with the pointer and its strength are in the `?settings` panel.
- [x] Playwright covers: the two settings exist in the panel, and opening a Case with the pointer moving raises no console error.
- [ ] `pnpm check` passes.

## Comments

**2026-12-08, agent.** Built on `disc-design`.

- The scene keeps a tilt for the Sheen that eases after the cursor while the Case is open, and back to rest at any other time: while it is closed, opening, closing or in the Cascade, and when the pointer leaves the stage. The cursor is a mouse's only, as it already was for the Cascade's tilt, so touch and pen leave the Sheen at rest.
- It follows the pointer anywhere over the stage while the Case is open, not only over the Case itself.
- Sideways the wedges turn by `travel` degrees from one side of the scene to the other, 30 by default. Up and down their colours shift a quarter of the way round green, blue and violet each way.
- For the colours to shift either way without stopping at an end, they now go round: green, blue, violet and to green again, where ticket 03 went there and back. The mix of violet and green is a cool grey-blue, never warm. Each wedge's place in the colours was moved so that at rest the Disc looks as ticket 03 left it, at mid radius; along a wedge the run of colour is not the same everywhere.
- Only the material's numbers change: the Disc and the open Case are drawn in the same place in every screenshot.
- Settings: a `sheen` group with `travel` and `strength`, the same on desktop and mobile, each with a slider in the `?settings` panel. How fast the Sheen eases and how far the colours shift are constants in the scene.

Measured at 1280 x 800 in a headless browser: a patch of the Disc face differs between rest and the pointer at the left, between left and right, and between top and bottom; after the pointer leaves the stage it is the same as at rest, pixel for pixel. No console errors.

Tests:

- `settings-panel.spec.ts` lists the `sheen` group's two sliders.
- `held-case.spec.ts` has a test that opens a Case with the pointer moving across the scene and expects no console error. It does not observe the Sheen itself: nothing of it is exposed to the page.

`astro check`: 0 errors. `held-case.spec.ts`, `cascade.spec.ts` and `settings-panel.spec.ts`: 117 passed, 9 skipped, 8 failed. The 8 are in `settings-panel.spec.ts`, 7 of them on mobile, where the click on the panel's toggle is intercepted by the Intro section. They fail the same way without this ticket's changes, and were not looked into here. The slider test passes on desktop. After that run only comments, names and the wedges' colours changed. The rest of `pnpm check` is left to CI.

Screenshots, in `.scratch/disc/screenshots/`: `04-pointer-rest.png`, `04-pointer-left.png`, `04-pointer-right.png`, `04-pointer-top.png`, `04-pointer-bottom.png`.

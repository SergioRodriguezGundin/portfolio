# 03: Turn the Held Case

**What to build:** While a Case is held and closed, dragging on the stage turns it, so the visitor can look at its Back cover and Spines.

See the spec: `.scratch/held-case/spec.md`.

**Blocked by:** 02 (Pick the Active Case up and put it back).

**Status:** ready-for-human

- [x] With a Held Case, a drag anywhere on the stage turns it and does not move the Cascade.
- [x] The turn is free about the vertical axis: the Case can be left showing its Back cover.
- [x] The vertical tilt is limited.
- [x] The Case stays where the visitor leaves it.
- [x] A press shorter than the drag distance is still a click: outside the Case it puts the Case back.
- [x] It works with a mouse and with a finger; a vertical swipe still scrolls the page and puts the Case back.
- [x] A Case put back returns to the Cascade facing the way the Cascade's Cases face, whatever way it was left.
- [x] Playwright covers: a drag turns the Case and leaves the Active Case unchanged.
- [x] `pnpm check` passes.

## Comments

**2026-12-01, agent.** Built on `held-case`.

How it works:

- The scene has `turn(right, down)`, in pixels of drag. 0.008 radians a pixel: about 390 px for half a turn. The tilt stops at 35 degrees either way. Both are constants in `cascade-scene.ts` until ticket 07.
- The canvas's `data-turn` says how the Held Case is turned, in degrees: about the vertical axis, then of tilt. It is `0 0` in the Cascade. The tests read it.
- A press that begins with a Case held turns it and never moves the Cascade. On its way back the Case turns the short way from however it was left to the way the Cascade's Cases face.

For Sergio to judge:

- The Case turns from the first pixel of the press, not after the drag distance. So a press that moves less than 50 px in all turns the Case a little (up to about 23 degrees) and is still a click: outside the Case it puts it back. Waiting 50 px before turning felt worse on paper; say if you would rather have that.
- With a Held Case, the drag distance is how far the press has moved in all, not how far it ends from where it began: a turn there and back is a drag.
- A Case picked up again while it is still on its way back comes out turned the way it was left, not facing the front.
- With a finger, the tilt is only reached by a drag that starts sideways: a vertical swipe scrolls the page, as the ticket asks.

Not covered by a test: the finger, and the way the Case faces once put back. Both were checked once with a throwaway script at 1280 x 800 and 375 x 812: a sideways finger drag turned the Case and left Fanship active; a vertical swipe scrolled the page and put the Case back; screenshots showed the Back cover at 180 degrees, a Spine with the tilt at its limit, and the Case back in the Cascade facing as the others.

`pnpm check`: 0 type errors, 139 Playwright tests pass, 1 skipped (the cursor test, on mobile).

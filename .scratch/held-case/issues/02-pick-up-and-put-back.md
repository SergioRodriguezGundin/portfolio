# 02: Pick the Active Case up and put it back

**What to build:** A click on the Active Case makes it the Held Case: it comes to the foreground, closed, with the rest of the Cascade behind a paper veil. Esc, a click outside it, scrolling or an arrow key puts it back.

See the spec: `.scratch/held-case/spec.md`.

**Status:** ready-for-human

- [x] A click on the Active Case brings it towards the camera and to the centre of the stage; the canvas's `data-case` goes from `cascade` to `held`.
- [x] A click on any other Case still only moves the Cascade to it.
- [x] The other Cases stay in place behind a paper-coloured veil drawn inside the scene. No blur.
- [x] The Held Case does not float or tilt toward the cursor; the Cascade behind it still does.
- [x] Over the Active Case the cursor is a hand.
- [x] Esc and a click outside the Case put it back, animated.
- [x] Scrolling and the arrow keys put it back and still move the page; the scroll is never locked.
- [x] Putting back during the pick-up animation reverses it from where it is.
- [x] If the section leaves the screen or the window crosses the mobile width, the Case is back in the Cascade without animation.
- [x] With reduced motion or without 3D, nothing changes.
- [x] Playwright covers: pick up, each way of putting back, and a click on a Case that is not active.
- [x] `pnpm check` passes.

## Comments

**2026-12-01, agent.** Built on `held-case`.

How it works:

- The scene has `pickUp()`, `putBack()` and `holding`. It takes the front Case from its place in the Cascade to the held pose in 0.6 s, and back at the same speed, so putting back mid-way reverses it from where it is. It puts the Case back at once, itself, when the stage leaves the screen or the window crosses the mobile width, and whenever the Cascade is asked to show another Case at the front.
- The veil is a paper-coloured sheet at 82% drawn over the whole Cascade. The Case that is out of the Cascade is drawn in a second pass over it. With one pass, the Held Case's glass showed the Cascade without its veil along its edges, because glass shows only what is drawn before it and the veil is drawn after.
- `GLOSSARY.md` has a new term, **Veil**.

For Sergio to judge:

- On desktop the Held Case stands 0.2 scene units left of the centre of the stage, not at the centre. At the centre, on a 1280 px wide screen, the Details card covers the Case's right edge. On mobile it stands in the upper part, above the card. Both poses are constants in `cascade-scene.ts` until ticket 07 moves them to the settings panel.
- A click on the Details card does not put the Case back: the card is where ticket 05's button goes.
- A click on the Held Case does nothing until ticket 04. A sideways drag while a Case is held still moves the Cascade, which puts the Case back, until ticket 03.
- The hand cursor is worked out when the mouse moves. If the Case moves under a still mouse, the cursor is stale until the next move.

Not covered by a test: that the put-back is animated, the reversal mid-way, and the veil. `data-case` changes the moment the state does, so the tests cannot tell an animated put-back from an instant one. They were checked by eye in screenshots at 1280 x 800 and 375 x 812.

`pnpm check`: 0 type errors, 129 Playwright tests pass, 1 skipped (the cursor test, on mobile).

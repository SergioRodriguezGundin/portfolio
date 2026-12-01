# 02: Pick the Active Case up and put it back

**What to build:** A click on the Active Case makes it the Held Case: it comes to the foreground, closed, with the rest of the Cascade behind a paper veil. Esc, a click outside it, scrolling or an arrow key puts it back.

See the spec: `.scratch/held-case/spec.md`.

**Status:** ready-for-agent

- [ ] A click on the Active Case brings it towards the camera and to the centre of the stage; the canvas's `data-case` goes from `cascade` to `held`.
- [ ] A click on any other Case still only moves the Cascade to it.
- [ ] The other Cases stay in place behind a paper-coloured veil drawn inside the scene. No blur.
- [ ] The Held Case does not float or tilt toward the cursor; the Cascade behind it still does.
- [ ] Over the Active Case the cursor is a hand.
- [ ] Esc and a click outside the Case put it back, animated.
- [ ] Scrolling and the arrow keys put it back and still move the page; the scroll is never locked.
- [ ] Putting back during the pick-up animation reverses it from where it is.
- [ ] If the section leaves the screen or the window crosses the mobile width, the Case is back in the Cascade without animation.
- [ ] With reduced motion or without 3D, nothing changes.
- [ ] Playwright covers: pick up, each way of putting back, and a click on a Case that is not active.
- [ ] `pnpm check` passes.

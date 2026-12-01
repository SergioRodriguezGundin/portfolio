# 03: Turn the Held Case

**What to build:** While a Case is held and closed, dragging on the stage turns it, so the visitor can look at its Back cover and Spines.

See the spec: `.scratch/held-case/spec.md`.

**Blocked by:** 02 (Pick the Active Case up and put it back).

**Status:** ready-for-agent

- [ ] With a Held Case, a drag anywhere on the stage turns it and does not move the Cascade.
- [ ] The turn is free about the vertical axis: the Case can be left showing its Back cover.
- [ ] The vertical tilt is limited.
- [ ] The Case stays where the visitor leaves it.
- [ ] A press shorter than the drag distance is still a click: outside the Case it puts the Case back.
- [ ] It works with a mouse and with a finger; a vertical swipe still scrolls the page and puts the Case back.
- [ ] A Case put back returns to the Cascade facing the way the Cascade's Cases face, whatever way it was left.
- [ ] Playwright covers: a drag turns the Case and leaves the Active Case unchanged.
- [ ] `pnpm check` passes.

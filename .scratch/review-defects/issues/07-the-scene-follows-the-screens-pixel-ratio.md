# 07: The scene follows the screen's pixel ratio

**What to build:** The Cascade scene reads the device pixel ratio once, when it is built. Dragging the window to a screen of another density, or zooming the page, leaves it blurred or needlessly heavy until a reload. The scene takes the current ratio whenever it resizes, within the same cap it has today.

**Blocked by:** None (can start immediately).

**Status:** ready-for-agent

- [ ] After a zoom change or a move to a screen of another density, the Cascade is as sharp as after a reload.
- [ ] The cap on the ratio is the same as today.
- [ ] Anything else sized from the ratio at build time (the glass, the prints' filtering) is still right after the change.
- [ ] Looked at in the browser by zooming in and out.

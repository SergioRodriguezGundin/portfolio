# 07: The scene follows the screen's pixel ratio

**What to build:** The Cascade scene reads the device pixel ratio once, when it is built. Dragging the window to a screen of another density, or zooming the page, leaves it blurred or needlessly heavy until a reload. The scene takes the current ratio whenever it resizes, within the same cap it has today.

**Blocked by:** None (can start immediately).

**Status:** ready-for-agent

- [x] After a zoom change or a move to a screen of another density, the Cascade is as sharp as after a reload.
- [x] The cap on the ratio is the same as today.
- [x] Anything else sized from the ratio at build time (the glass, the prints' filtering) is still right after the change.
- [x] Looked at in the browser by zooming in and out.

## Comments

**2026-12-21, agent.** Done on `review-defects`. The scene takes the pixel ratio on every resize, under the same cap of 2, and sets the glass's picture scale with it, so that picture is still taken at the highest ratio; the renderer reads that scale on every frame. The prints' filtering is a fixed anisotropy and does not come from the ratio. Since another screen's density can leave the pane the size it was, the scene also listens to a `(resolution: …dppx)` query for the ratio as it is, asked again after each change. The types pass. Looked at in Chromium on the dev server by zooming with the device metrics emulation, built at 100%: at 150, 200, 300, 80 and 100 again the canvas has the pane's size times the ratio, 2 at 300%, and at 200% it has the very pixels a reload at 200% gives; before, it kept the ratio it was built with. Not confirmed: the density query by itself. Under the emulation a change of ratio that leaves the viewport's size alone fires no media query at all, a width one included, so that path was not seen running; a real move between two screens was not tried. The two screenshots compared were taken mid-Passage, with the Cascade faded, so the glass was not judged by eye.

# 05: Development settings panel for the Cascade

**What to build:** While developing, Sergio opens a settings panel over Journey and tunes the scene by eye: a slider for every scene setting, changing the Cascade live, with a reset and a "copy values" action that gives the current set in the shape the scene settings use. Visitors never see it.

See the spec: `.scratch/journey-cascade/spec.md` (Modules: Settings panel, Scene settings). The prototype's panel on the branch `prototype/journey-cascade` is the reference for what it offers.

**Blocked by:** 02 (The Cascade of Cases, moved by scrolling).

**Status:** ready-for-human

- [x] The panel has a slider for each camera, Case, cascade and parallax setting, grouped as in the spec, and shows each current value.
- [x] Moving a slider changes the Cascade at once.
- [x] The panel edits the set for the current viewport (desktop or mobile) and says which one it is editing.
- [x] Reset returns the current set to the values in the code.
- [x] "Copy values" puts the current set on the clipboard in the same shape as the scene settings, so it can be pasted over them. If the clipboard is unavailable the values can still be selected and copied by hand.
- [x] The panel can be collapsed, and starts collapsed on a narrow screen.
- [x] The panel is not rendered in a production build, and a Playwright test asserts it is absent from the page as tested or, if the tests run against the dev server, that it only appears when asked for.
- [x] `pnpm check` passes.

## Comments

**2026-11-30, agent.** Implemented on `journey-cascade/05-settings-panel`. `pnpm check` passes, three runs in a row.

It did not at first. Older Cascade and portrait tests timed out at random, on untouched `v2.0` too, and CI has failed on every PR since ticket 02. The cause is the 3D scenes being drawn in software: with eight test pages at once they starve each other, and on CI's small runner a page takes longer to build its scenes than the tests waited. The Playwright config now runs at most four workers locally and allows 90 seconds a test and 15 a check, and the two tight waits in the section tests are longer. Whether that is enough for CI's runner is only known once this ticket's PR has run there; the same tests pass locally pinned to a single core.

How to open it: run the dev server and add `?settings` to the address (`/?settings#journey`). The tests run against the dev server, so the panel appears only when asked for; a production build drops its code and styles (checked by building and searching the output).

Decisions made along the way:

- The sliders are named with the scene settings' own names (`posX`, `dolly`, `pushX`), so the panel reads like the code it is pasted into. Their ranges are the prototype's.
- "Copy values" writes the set for the current viewport only, as the `desktop: { ... },` or `mobile: { ... },` block of the scene settings, ready to paste over that block.
- The panel sits at the top left of the stage. On desktop it covers part of the Cascade while open; collapse it to see the whole scene.
- The prototype's panel also switched the colour field and the materials. The spec settled both, so this panel leaves them out.
- The exit, float-speed and tilt-easing numbers are still constants in the scene (see ticket 04), so the panel has no sliders for them.
- The live-change test does not look at the render. It flips the Cascade to the right with the `right` slider and checks that a click where a Case stood now finds none, then resets and checks that the click finds it again.
- The panel's tests read the values off the panel and write out only the shape they are copied in, so pasting retuned values over the scene settings does not break them.
- The Cascade still tilts toward the cursor while it is over the panel, as it does over the details card. If that gets in the way of tuning, set `pushX` and `pushY` to 0 first, or ask for the tilt to rest under the panel.
- The panel's look (monospace, grey, a border) is outside the design system on purpose, so it is not taken for part of the page. That is written only in its stylesheet, not in an ADR.

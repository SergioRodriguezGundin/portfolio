# 01: The Ribbon replaces the Planet

**What to build:** The Planet goes. The Grid takes its place behind every section, with the Ribbon waving through it inside the Ribbon silhouette and the Pointer halo following the pointer.

See the spec: `.scratch/ribbon/spec.md`.

**Status:** ready-for-agent

- [x] The Grid covers the whole screen at an 8px pitch, fixed behind every section; at rest a square is 2px and paper-tint, and none is ever larger than 6px.
- [x] The Ribbon runs from the bottom-left corner to the top-right and never leaves the Ribbon silhouette, on desktop and on mobile.
- [x] Across its width the Ribbon runs from night at its edges through ultramarine to tennis-ball at its core, with no transparency.
- [x] It waves slowly (one wave in 12 to 16 seconds), with no recognisable loop, and splits only now and then.
- [x] The Pointer halo follows the pointer on every section, ultramarine at its rim and tennis-ball at its centre, adds to the Ribbon where it is over it, and dies away when the pointer leaves. Touch gets none.
- [x] With reduced motion the Grid is in Intro, still, with no Pointer halo, and scrolls away with it.
- [x] The Name heading's clear box is gone, and so are the Planet's files and names.
- [x] Playwright covers the five checks in the spec.
- [ ] The Cascade's and the Held Case's tests pass unchanged.
- [ ] `pnpm check` passes.

## Comments

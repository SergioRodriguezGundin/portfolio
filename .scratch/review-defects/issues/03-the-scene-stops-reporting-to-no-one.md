# 03: The scene stops reporting to no-one

**What to build:** The Cascade scene, the Grid and the prints still publish their state for tests that no longer exist (AGENTS.md: one smoke test, on purpose). Some of that is written every frame: the Float and Float shadow readouts, the Held Case's box projected corner by corner, the Grid's ready mark. All of it goes, and the page looks and behaves exactly as before while doing less work per frame.

**Blocked by:** None (can start immediately).

**Status:** ready-for-agent

- [ ] The canvas carries no data attribute that nothing reads: the Case state, turn, glass, Float, Float shadow, Case box and Disc stickers readouts are gone, with the per-frame code that fed them.
- [ ] An attribute stays only if CSS, a script or the smoke test reads it (check each with a search before deleting; the one that marks the Case as held drives the Details card and stays).
- [ ] The Grid and the Cover no longer write a ready mark that nothing reads.
- [ ] The Back cover and Disc stickers composers no longer build and return layout records that their caller ignores.
- [ ] Exports with no consumer outside their own file are no longer exported, or are deleted if unused inside it too.
- [ ] The smoke test still passes without change, or with only the selectors it really needs.
- [ ] Looked at in the browser: Cascade, Held Case open and closed, Float, Disc stickers and Grid are unchanged.

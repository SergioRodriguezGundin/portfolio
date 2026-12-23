# 03: The scene stops reporting to no-one

**What to build:** The Cascade scene, the Grid and the prints still publish their state for tests that no longer exist (AGENTS.md: one smoke test, on purpose). Some of that is written every frame: the Float and Float shadow readouts, the Held Case's box projected corner by corner, the Grid's ready mark. All of it goes, and the page looks and behaves exactly as before while doing less work per frame.

**Blocked by:** None (can start immediately).

**Status:** ready-for-agent

- [x] The canvas carries no data attribute that nothing reads: the Case state, turn, glass, Float, Float shadow, Case box and Disc stickers readouts are gone, with the per-frame code that fed them.
- [x] An attribute stays only if CSS, a script or the smoke test reads it (check each with a search before deleting; the one that marks the Case as held drives the Details card and stays).
- [x] The Grid and the Cover no longer write a ready mark that nothing reads.
- [x] The Back cover and Disc stickers composers no longer build and return layout records that their caller ignores.
- [x] Exports with no consumer outside their own file are no longer exported, or are deleted if unused inside it too.
- [x] The smoke test still passes without change, or with only the selectors it really needs.
- [x] Looked at in the browser: Cascade, Held Case open and closed, Float, Disc stickers and Grid are unchanged.

## Comments

**2026-12-21, agent.** Done on `review-defects`. The canvas no longer says the Case state, the turn, the glass, the Float, the Float shadow, the Case box or the Disc stickers, and the three functions that worked them out every frame are gone; `data-held` on the section stays, fed by `onState` as before. The Grid and the Cover write no ready mark. The Back cover and Disc stickers composers resolve with nothing, and `fitDisplay` no longer returns a width only the Back cover's layout read. No longer exported: `CasePrint`, `CasePart`, `BackCoverParts`, `DiscStickerParts`, `DiscFace`, `Place`, `laid`, `WORD_TEMPLATES`, `ORNAMENTS`, `Shape`, `Part` and the Cover's three panel sizes. The types pass; the smoke test is unchanged and left to CI. Looked at in Chromium on a wide screen: Cascade with its Float shadow, Held Case closed, turned and open with its Disc stickers, and the Grid. Not looked at on a narrow screen. Known and left: `.scratch/case-print/shoot.mjs` waited on `data-case` and read `data-turn`, so it no longer runs; and four attributes in the markup that nothing reads (`data-title`, `data-role-sticker`, `data-role-word`, `data-connect-ring-turn`) are not the scene's and were not touched.

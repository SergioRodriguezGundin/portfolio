# 01: The Shelf, with the pointer choosing the Active Case

**What to build:** Journey's Cases stand spine-on in a row, the Shelf, in place of the Cascade. The Case under the pointer turns to face the visitor and its neighbours move aside. Journey is one screen tall, with no scroll steps. The Details card and its button stay where they are today, describing the Active Case, until ticket 04. Sergio judges the arrangement and the movement before the other tickets start.

See the spec: `.scratch/journey-shelf/spec.md`. The reference is the video named there, from second 7 to second 16.

**Status:** ready-for-agent

- [x] The six Cases stand in one row, spine-on, Fanship on the left and Dreamfit on the right.
- [x] The row is centred on the stage and fits inside it at 1280 x 800 and at 375 x 812. It does not scroll sideways and no Case is repeated.
- [x] Exactly one Case is the Active Case at all times: it faces the visitor, showing its Cover, and its neighbours stand aside. Only that gap moves; the row as a whole stays where it is.
- [x] When Journey arrives the Active Case is Fanship's. `/#journey` lands the same way.
- [x] The Case under the pointer becomes the Active Case. When the pointer leaves the Shelf, the last one stays.
- [x] On a change, the old Active Case turns back spine-on while the new one turns to face, and the gap closes and opens with them.
- [x] A click on a Case picks it up. Turning, opening, closing, putting back and the Veil work as today, from the Shelf and back to it.
- [x] While a Case is held, the pointer over other Cases does not change the Active Case.
- [x] Journey is one screen tall after its Passage. The scroll chooses nothing; scrolling still puts a Held Case back.
- [x] The background does not change with the Active Case, and the Planet shows behind the Shelf.
- [x] The Details card shows the Active Case's project, as today.
- [x] "Cascade" becomes "Shelf" in code, comments and tests: the scene and settings files, the `data-cascade` attribute, and `cascade.spec.ts`. The settings panel (`?settings`) still opens; ticket 05 gives it the Shelf's values.
- [x] Without 3D or with reduced motion, the flat list is as today.
- [x] Playwright covers: Fanship active on arrival; hovering a Case makes it active; the last one stays when the pointer leaves; a click picks up; no change of Active Case while one is held; Journey one screen tall; reduced motion. No test fixes a position, angle or time. Tests that relied on scroll steps are rewritten or removed.
- [x] `pnpm check` passes.
- [x] Screenshots at 1280 x 800 and 375 x 812, with the first, a middle and the last Case active, are left in `.scratch/journey-shelf/screenshots/` for Sergio to judge.

## Comments

**2026-12-03, implementation.** Done on `journey-shelf`. What to know when judging:

- **The row is not centred on desktop yet.** The Details card stays on the right until ticket 04, and a centred row would stand under it, so the camera looks right of the row (`posX: 0.8`) and the row stands in the part of the stage left of the card. Once the card leaves the Shelf, `posX` goes to 0. On mobile the row is centred, above the card.
- **A long lens.** The camera stands further back with a narrow fov (desktop 8 / 22°, mobile 9.5 / 24°), and every Case is turned squarely to the camera, so spines read flat as in the video. The Held Case's values were scaled to keep its size on screen.
- **On the Shelf the pointer chooses by slot.** A Case is chosen by its place in the row at rest, not by its moving mesh: a turning Case sweeps sideways and would otherwise steal the pointer from the spine beside it. Each slot takes in the spacing, so there are no dead gaps between spines. The gap's width is shared so the row keeps its width, even when the pointer sweeps several Cases faster than a turn.
- **Pieces of 03 and 05 came along.** The scroll steps that the arrow keys used are gone, so left and right now move the Active Case directly; up and down are left to the browser. A tap on a spine-on Case makes it active. The settings type lost the Cascade's values (yaw, roll, cascade, parallax) and has the Shelf's instead (`case.size`, `shelf.spacing/gap/fill/turnTime`), because the scene no longer reads the old ones. Tickets 03 and 05 still own their tests and their tuning.
- **Not this ticket:** the white edges around the Cases are the glass's own, as in the Cascade (`.scratch/ps1-case/screenshots/06-cascade-mobile.png`).
- **Checks:** `astro check` and the full Playwright suite pass (193 passed, 13 skipped per project). The suite ran on another port, because 4322 was held by another session's dev server.


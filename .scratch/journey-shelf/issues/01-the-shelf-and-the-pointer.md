# 01: The Shelf, with the pointer choosing the Active Case

**What to build:** Journey's Cases stand spine-on in a row, the Shelf, in place of the Cascade. The Case under the pointer turns to face the visitor and its neighbours move aside. Journey is one screen tall, with no scroll steps. The Details card and its button stay where they are today, describing the Active Case, until ticket 04. Sergio judges the arrangement and the movement before the other tickets start.

See the spec: `.scratch/journey-shelf/spec.md`. The reference is the video named there, from second 7 to second 16.

**Status:** ready-for-agent

- [ ] The six Cases stand in one row, spine-on, Fanship on the left and Dreamfit on the right.
- [ ] The row is centred on the stage and fits inside it at 1280 x 800 and at 375 x 812. It does not scroll sideways and no Case is repeated.
- [ ] Exactly one Case is the Active Case at all times: it faces the visitor, showing its Cover, and its neighbours stand aside. Only that gap moves; the row as a whole stays where it is.
- [ ] When Journey arrives the Active Case is Fanship's. `/#journey` lands the same way.
- [ ] The Case under the pointer becomes the Active Case. When the pointer leaves the Shelf, the last one stays.
- [ ] On a change, the old Active Case turns back spine-on while the new one turns to face, and the gap closes and opens with them.
- [ ] A click on a Case picks it up. Turning, opening, closing, putting back and the Veil work as today, from the Shelf and back to it.
- [ ] While a Case is held, the pointer over other Cases does not change the Active Case.
- [ ] Journey is one screen tall after its Passage. The scroll chooses nothing; scrolling still puts a Held Case back.
- [ ] The background does not change with the Active Case, and the Planet shows behind the Shelf.
- [ ] The Details card shows the Active Case's project, as today.
- [ ] "Cascade" becomes "Shelf" in code, comments and tests: the scene and settings files, the `data-cascade` attribute, and `cascade.spec.ts`. The settings panel (`?settings`) still opens; ticket 05 gives it the Shelf's values.
- [ ] Without 3D or with reduced motion, the flat list is as today.
- [ ] Playwright covers: Fanship active on arrival; hovering a Case makes it active; the last one stays when the pointer leaves; a click picks up; no change of Active Case while one is held; Journey one screen tall; reduced motion. No test fixes a position, angle or time. Tests that relied on scroll steps are rewritten or removed.
- [ ] `pnpm check` passes.
- [ ] Screenshots at 1280 x 800 and 375 x 812, with the first, a middle and the last Case active, are left in `.scratch/journey-shelf/screenshots/` for Sergio to judge.

## Comments

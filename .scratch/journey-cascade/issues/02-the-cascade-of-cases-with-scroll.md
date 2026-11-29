# 02: The Cascade of Cases, moved by scrolling

**What to build:** A visitor whose browser can draw 3D, and who has not asked for reduced motion, sees Journey as the Cascade: six 3D Cases receding into depth, each with its Cover behind the glass, the most recent at the front. The section stays pinned while they scroll; each scroll step brings the next Case to the front, and after the last one the page carries on. A card beside the Cascade describes the Active Case and a counter shows how far through they are. On a narrow screen the Cascade uses its own framing and the card sits at the bottom. Everyone else keeps the list from ticket 01.

See the spec: `.scratch/journey-cascade/spec.md` ("What the prototype settled" for the materials, layout, proportions and the desktop and mobile scene settings; Modules: Cascade scene, Journey section, Scene settings). The prototype is on the branch `prototype/journey-cascade` as a reference only: rewrite, do not copy it across.

**Blocked by:** 01 (Journey lists the six projects).

**Status:** ready-for-human

- [x] With 3D available and no reduced-motion preference, Journey upgrades from the list to the pinned Cascade. The list's flat Covers give way to the canvas and the entries become the details card.
- [x] A Case has the black plastic hinge strip on the left and glass over the front, with the "sheen" materials from the spec, and shows the same composed Cover as the list.
- [x] Every camera, Case, cascade and parallax number comes from one settings object with a desktop and a mobile set, starting from the values in the spec. The mobile set applies below 768px wide, including when the width changes while the page is open.
- [x] The page's scroll position alone decides the Active Case. On arrival the first project is active; one scroll step makes the next active; past the last step the section scrolls away.
- [x] The details card shows the Active Case's entry, and the section marks which entry is active. The counter matches it.
- [x] All six entries stay in the accessibility tree whichever is active, and the canvas is hidden from assistive technology.
- [x] With reduced motion emulated, or with 3D drawing unavailable, the section is not pinned, has no canvas, and shows the list.
- [x] The scene's code loads only when the section upgrades, renders only while the section is on screen, and caps the pixel ratio at 2.
- [x] Following a link to `#journey` lands on the section with the first Case at the front.
- [x] Playwright tests cover: the first entry active on arrival, stepping by scroll to the next and to the last, leaving the section, the counter, the reduced-motion list and the no-3D list, on the desktop and mobile projects.
- [ ] `pnpm check` passes, and the Cascade has been compared by eye with the prototype's variant C on desktop and at a mobile width.

## Comments

**Implemented on `journey-cascade/02-cascade-scroll` (cut from `v2.0`).** `pnpm check` passes. The last box stays open: the Cascade was looked at in the browser at 1280x800 and 375x812, but not side by side with the prototype's variant C. That comparison is left for Sergio.

- The settings are in `src/scripts/cascade-settings.ts`, the scene in `src/scripts/cascade-scene.ts`, and the upgrade and the scroll steps in `src/scripts/journey.ts`.
- Journey is the last section of the page, so nothing follows it to scroll into. "Past the last step the section scrolls away" is tested as: at the last step the section ends exactly at the bottom of the screen, and scrolling back above the section leaves it with the first project active.
- A scroll step is 70% of the small viewport height (`70svh`), so it matches the pinned stage on phones whose toolbars collapse.
- A Case that has been passed is simply hidden once the next one is nearer the front, so it never covers the Active Case. The slide out past the camera is ticket 04's. One thing to settle there: the spec says a passed Case leaves "on the side the Cascade runs to" (the left), but the prototype sent it to the right, under the card. The `parallax` values are in the settings and nothing reads them yet.
- The scene exposes "show this progress" and "dispose". "Which Case is under this point" comes with ticket 03, which is the first to need it.
- The scene draws only while it is on screen and still catching up with the scroll position, not on every frame. Ticket 04's float will need frames while on screen.
- On screens narrower than 768px the card hides the stack and milestones from sight and keeps them for assistive technology, as the prototype did. Whether sighted mobile visitors should reach them is still open (see the spec's Further Notes).
- The card swaps entries at once, with no fade: the design system's only motion style is the wipe, and the prototype's 300ms fade was not it.
- The card is as tall as the longest entry (636px at 1280x720, La Liga Fantasy). In a desktop window shorter than about 650px its bottom is cut off by the pinned stage.
- On a reload part-way through, the Cascade starts at the restored step instead of running through the Cases from the first.
- The section marks the active entry with `aria-current="true"` on its article.
- The list tests in `tests/e2e/journey.spec.ts` now run with reduced motion, since that is where the list is on show. The Cascade's tests are in `tests/e2e/cascade.spec.ts`.
- The portrait's pointer test in `tests/e2e/sections.spec.ts` was racy on the mobile project, on `v2.0` as well: an element screenshot of the portrait, which is wider than the mobile viewport, makes Playwright resize the viewport, and a resize clears the pointer trail. It now screenshots the part of the portrait that is on screen.
- Not tested automatically: that the mobile settings take over when the width crosses 768px, that drawing stops off screen, and the pixel-ratio cap. They are in the scene's code and were not measured.

# 02: The Cascade of Cases, moved by scrolling

**What to build:** A visitor whose browser can draw 3D, and who has not asked for reduced motion, sees Journey as the Cascade: six 3D Cases receding into depth, each with its Cover behind the glass, the most recent at the front. The section stays pinned while they scroll; each scroll step brings the next Case to the front, and after the last one the page carries on. A card beside the Cascade describes the Active Case and a counter shows how far through they are. On a narrow screen the Cascade uses its own framing and the card sits at the bottom. Everyone else keeps the list from ticket 01.

See the spec: `.scratch/journey-cascade/spec.md` ("What the prototype settled" for the materials, layout, proportions and the desktop and mobile scene settings; Modules: Cascade scene, Journey section, Scene settings). The prototype is on the branch `prototype/journey-cascade` as a reference only: rewrite, do not copy it across.

**Blocked by:** 01 (Journey lists the six projects).

**Status:** ready-for-agent

- [ ] With 3D available and no reduced-motion preference, Journey upgrades from the list to the pinned Cascade. The list's flat Covers give way to the canvas and the entries become the details card.
- [ ] A Case has the black plastic hinge strip on the left and glass over the front, with the "sheen" materials from the spec, and shows the same composed Cover as the list.
- [ ] Every camera, Case, cascade and parallax number comes from one settings object with a desktop and a mobile set, starting from the values in the spec. The mobile set applies below 768px wide, including when the width changes while the page is open.
- [ ] The page's scroll position alone decides the Active Case. On arrival the first project is active; one scroll step makes the next active; past the last step the section scrolls away.
- [ ] The details card shows the Active Case's entry, and the section marks which entry is active. The counter matches it.
- [ ] All six entries stay in the accessibility tree whichever is active, and the canvas is hidden from assistive technology.
- [ ] With reduced motion emulated, or with 3D drawing unavailable, the section is not pinned, has no canvas, and shows the list.
- [ ] The scene's code loads only when the section upgrades, renders only while the section is on screen, and caps the pixel ratio at 2.
- [ ] Following a link to `#journey` lands on the section with the first Case at the front.
- [ ] Playwright tests cover: the first entry active on arrival, stepping by scroll to the next and to the last, leaving the section, the counter, the reduced-motion list and the no-3D list, on the desktop and mobile projects.
- [ ] `pnpm check` passes, and the Cascade has been compared by eye with the prototype's variant C on desktop and at a mobile width.

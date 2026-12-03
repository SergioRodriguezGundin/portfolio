# 03: The Passage from Journey to About

**What to build:** Scrolling down past the last Case goes through Journey: the Details card, then the Cascade, grow towards the visitor and fade away while About arrives from the back. It reuses what ticket 02 built.

See the spec: `.scratch/scroll-depth/spec.md`.

Blocked by: 02

**Status:** ready-for-agent

- [ ] The Passage is 100svh of scroll after the last Case's step, with the behaviour of ticket 02: tied to the scroll, reversible, both sections on screen half-way.
- [ ] Journey goes by layers: the Details card first and fastest, then the Cascade. The scene is not changed: the canvas is moved as an element.
- [ ] With the flat list instead of the Cascade (no 3D), there is no Passage out of Journey that hides list entries: report how it behaves and what was chosen.
- [ ] A Held Case is put back when the Passage starts, as it is on any scroll.
- [ ] During the Passage neither section answers the pointer or the keyboard. Scrolling back up returns to the last Case active.
- [ ] About arrives as one sheet. It is empty: no elements' entrance is built for it.
- [ ] `/#about` lands on About fully arrived.
- [ ] Both Passages take their values from the same file.
- [ ] With reduced motion or without JavaScript, the page is as today.
- [ ] Playwright covers: both sections visible half-way; Journey gone and not clickable at the end; the last Case active on scrolling back; the anchor; reduced motion.
- [ ] The Cascade's and the Held Case's tests pass unchanged.
- [ ] `pnpm check` passes.

## Comments

**2026-12-03, agent:** `.scratch/journey-shelf/spec.md` replaces the Cascade with the Shelf and the Marquee, and Journey loses its scroll steps. If this ticket is built after that one, read "the last Case's step" as the end of Journey's one screen, "the Details card, then the Cascade" as the Marquee and the button, then the Shelf, and "the last Case active" as the Active Case unchanged.

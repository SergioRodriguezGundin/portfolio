# 03: Move through the Cascade with the keyboard, a drag or a click

**What to build:** A visitor can move through the Cascade without the scroll wheel. The arrow keys go one Case forward or back while the section is pinned. Dragging sideways on the Cascade moves one Case. Clicking or tapping a Case further back brings it to the front. None of this gets in the way of ordinary page scrolling.

See the spec: `.scratch/journey-cascade/spec.md` (Navigation model; Behaviour details).

**Blocked by:** 02 (The Cascade of Cases, moved by scrolling).

**Status:** ready-for-agent

- [ ] Each of these moves works by scrolling the page to the wanted Case's step. Nothing besides the scroll position stores the Active Case.
- [ ] Arrow right or down makes the next Case active and arrow left or up the previous one, only while the section is pinned.
- [ ] At the first and last Case the arrow keys are left alone, so the page scrolls on.
- [ ] Arrow keys are left alone while focus is in a form field or editable text.
- [ ] A horizontal drag of more than about 50px on the Cascade moves one Case in the drag's direction.
- [ ] A press shorter than that on a Case brings that Case to the front.
- [ ] A vertical swipe on the Cascade scrolls the page as usual.
- [ ] These moves scroll smoothly.
- [ ] Playwright tests cover the arrow keys (stepping, both ends, focus in a field) and a click on a Case further back.
- [ ] `pnpm check` passes.

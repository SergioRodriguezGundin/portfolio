# 03: Move through the Cascade with the keyboard, a drag or a click

**What to build:** A visitor can move through the Cascade without the scroll wheel. The arrow keys go one Case forward or back while the section is pinned. Dragging sideways on the Cascade moves one Case. Clicking or tapping a Case further back brings it to the front. None of this gets in the way of ordinary page scrolling.

See the spec: `.scratch/journey-cascade/spec.md` (Navigation model; Behaviour details).

**Blocked by:** 02 (The Cascade of Cases, moved by scrolling).

**Status:** ready-for-human

- [x] Each of these moves works by scrolling the page to the wanted Case's step. Nothing besides the scroll position stores the Active Case.
- [x] Arrow right or down makes the next Case active and arrow left or up the previous one, only while the section is pinned.
- [x] At the first and last Case the arrow keys are left alone, so the page scrolls on.
- [x] Arrow keys are left alone while focus is in a form field or editable text.
- [x] A horizontal drag of more than about 50px on the Cascade moves one Case in the drag's direction.
- [x] A press shorter than that on a Case brings that Case to the front.
- [ ] A vertical swipe on the Cascade scrolls the page as usual.
- [x] These moves scroll smoothly.
- [x] Playwright tests cover the arrow keys (stepping, both ends, focus in a field) and a click on a Case further back.
- [x] `pnpm check` passes.

## Comments

**2026-11-29, agent.** Implemented on `journey-cascade/03-keyboard-drag-click`. `pnpm check` passes.

- To check by hand on a real touch screen: a vertical swipe over the Cascade scrolls the page, a sideways swipe moves one Case, and a tap on a Case further back brings it forward. The stage has `touch-action: pan-y pinch-zoom` for this, but the Playwright tests drive drags and clicks with a mouse, so the touch path has no automated proof. That box is left open.
- The Active Case is read from the scroll position only, so a second arrow press before the smooth scroll has passed halfway asks for the same Case again. A held key moves one Case.
- At the last Case the arrow keys are left alone, but Journey is the last section, so there is nothing further to scroll to yet.
- The click test presses a fixed point of the screen where a Case further back shows (one point per screen size). Retuning the scene settings may move the Cases off those points; the test then needs new points.

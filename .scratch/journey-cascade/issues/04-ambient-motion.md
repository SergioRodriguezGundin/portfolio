# 04: Ambient motion in the Cascade

**What to build:** The Cascade feels like objects in space. It tilts slightly as the visitor moves the cursor, which makes the reflections travel across the glass. The Cases float gently. A Case the visitor has moved past slides out of view past the camera, so the Active Case is never hidden.

See the spec: `.scratch/journey-cascade/spec.md` (Behaviour details; the `parallax` values in the scene settings).

**Blocked by:** 02 (The Cascade of Cases, moved by scrolling).

**Status:** ready-for-human

- [x] The Cascade tilts toward the cursor by the `pushX` and `pushY` settings, easing to the new angle, and returns to rest when the cursor leaves the section.
- [x] Each Case floats by the `float` setting, out of step with its neighbours.
- [ ] A passed Case slides out on the side the Cascade runs to and is hidden once clear. Scrolling back brings it in again.
- [x] The tilt and the float are the only ambient motion in the section.
- [ ] `pnpm check` passes, and the motion has been compared by eye with the prototype's variant C on desktop and at a mobile width.

## Comments

**2026-11-30, agent.** Implemented on `journey-cascade/04-ambient-motion`, all inside the Cascade scene. `pnpm check` passes. The motion maths is the prototype's variant C: same tilt axes and easing, same float, same exit.

Two boxes are left open for Sergio:

- **The passed Case's side.** This ticket and the spec say it slides out "on the side the Cascade runs to". The prototype sends it the other way: the Cascade runs left on desktop and the passed Case leaves to the right, towards the camera. The code follows the prototype, because a Case leaving to the left would cross in front of the Cases still standing. Either the wording or the code needs changing.
- **Comparing by eye with the prototype.** The agent checked still screenshots of the tilt at both ends and of the Cascade after a step, on desktop and at a mobile width. It did not watch the motion side by side with the prototype.

Decisions made along the way:

- The tilt follows a mouse only. A finger on the stage is a drag or a scroll, so on a touch screen the Cascade does not tilt. The prototype tilted on any pointer.
- A passed Case is hidden a whole step past the front (the prototype waited until 1.3 steps), so none is left standing at the edge of a very wide screen.
- With only the float left to draw, the scene draws 30 frames a second. Drawing every frame overloaded the headless test browser.
- The float still makes headless Chrome drop the browser's own key scroll when several tests run at once. The arrow-key test for the first and last Case now checks that the key is left to the browser, and no longer that the page then scrolls.
- The exit, float and tilt-easing numbers are constants in the scene, as in the prototype, not scene settings. The settings panel (ticket 05) cannot reach them unless they are moved.

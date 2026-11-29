# 04: Ambient motion in the Cascade

**What to build:** The Cascade feels like objects in space. It tilts slightly as the visitor moves the cursor, which makes the reflections travel across the glass. The Cases float gently. A Case the visitor has moved past slides out of view past the camera, so the Active Case is never hidden.

See the spec: `.scratch/journey-cascade/spec.md` (Behaviour details; the `parallax` values in the scene settings).

**Blocked by:** 02 (The Cascade of Cases, moved by scrolling).

**Status:** ready-for-agent

- [ ] The Cascade tilts toward the cursor by the `pushX` and `pushY` settings, easing to the new angle, and returns to rest when the cursor leaves the section.
- [ ] Each Case floats by the `float` setting, out of step with its neighbours.
- [ ] A passed Case slides out on the side the Cascade runs to and is hidden once clear. Scrolling back brings it in again.
- [ ] The tilt and the float are the only ambient motion in the section.
- [ ] `pnpm check` passes, and the motion has been compared by eye with the prototype's variant C on desktop and at a mobile width.

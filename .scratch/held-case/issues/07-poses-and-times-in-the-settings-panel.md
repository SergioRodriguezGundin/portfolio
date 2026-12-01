# 07: The poses and the times in the settings panel

**What to build:** The held pose, the open pose and the durations become settings, with separate desktop and mobile values, editable in the `?settings` panel, so Sergio can tune them.

See the spec: `.scratch/held-case/spec.md`.

**Blocked by:** 06 (The Held Case on mobile).

**Status:** ready-for-agent

- [ ] `cascade-settings.ts` holds, for desktop and for mobile: the held pose (distance and size), the open pose (size and sideways shift), the vertical tilt limit, and the times to pick up, open and close.
- [ ] The `?settings` panel shows them in their own group and a change is seen at once on a Held Case.
- [ ] The panel can be used while a Case is held or open: presses on it do not put the Case back.
- [ ] The panel is still left out of a production build.
- [ ] `pnpm check` passes.

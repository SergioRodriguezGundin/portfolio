# 07: The poses and the times in the settings panel

**What to build:** The held pose, the open pose and the durations become settings, with separate desktop and mobile values, editable in the `?settings` panel, so Sergio can tune them.

See the spec: `.scratch/held-case/spec.md`.

**Blocked by:** 06 (The Held Case on mobile).

**Status:** ready-for-human

- [x] `cascade-settings.ts` holds, for desktop and for mobile: the held pose (distance and size), the open pose (size and sideways shift), the vertical tilt limit, and the times to pick up, open and close.
- [x] The `?settings` panel shows them in their own group and a change is seen at once on a Held Case.
- [x] The panel can be used while a Case is held or open: presses on it do not put the Case back.
- [x] The panel is still left out of a production build.
- [x] `pnpm check` passes.

## Comments

**2026-12-02, agent.** Built on `held-case`, on top of ticket 06.

How it works:

- The scene settings have a new group, `held`, in the desktop set and in the mobile set. The scene reads it on every frame, as it reads the others, so a slider is seen at once on a Case that is held or open.
- Its settings: `x`, `y`, `z` and `heldSize` are the held pose; `openSize`, `openFill` and `openShift` the open pose; `tiltLimit`, in degrees; `pickUpTime`, `openTime` and `closeTime`, in seconds.
- The values are the ones the scene had as constants, so nothing looks different without the panel.
- `z` is what the ticket calls the distance: where the Held Case stands along Z, larger being nearer the camera.
- A press on the panel was already the panel's own. Two more ways of putting the Case back from the panel are closed: scrolling the panel to its end no longer scrolls the page, and an arrow key pressed on one of its buttons no longer moves the Cascade. Esc still puts the Case back from anywhere.
- The panel is mounted as before, under `import.meta.env.DEV` and `?settings`. A production build was made and searched: it has none of the panel's code or styles.

More than the ticket lists:

- `x` and `y`. The held pose had them, with a value for each screen size, so they moved to the settings with the rest. `y` is what ticket 06 tuned on mobile.
- `openFill`: how much of the stage's width the open Case's spread may take. The open Case is `openSize`, or smaller where that share needs it. On mobile the share is what decides, so without it the size slider would do nothing there.

Left as it was:

- The time an open Case takes to close on its way back to the Cascade (0.9 s) is still a constant. The ticket names the times to pick up, open and close.
- The panel is at the top left on a wide screen, over the place where the Details card goes when the Case is open. It can be collapsed to look at the card.

New tests, at both screen sizes, with a Case held and the panel asked for: the held size and position follow their sliders and reset undoes them; the tilt stops at the limit the panel sets; the opening takes the time its slider says; open, the shift, the size and the share follow theirs. In each the Case stays held or open after presses on the panel.

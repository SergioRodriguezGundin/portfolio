# 03: Choosing the Active Case with the keyboard and by touch

**What to build:** The Active Case can be chosen without a mouse: with the left and right arrow keys, with a tap and with a sideways drag of the finger.

See the spec: `.scratch/journey-shelf/spec.md`.

Blocked by: 01

**Status:** ready-for-agent

- [ ] The left and right arrow keys move the Active Case one Case along the Shelf, and do nothing at either end.
- [ ] The up and down arrow keys are left to the browser: they scroll the page, into and out of Journey.
- [ ] The arrow keys do nothing in a form field or editable text, with a modifier key, or before Journey has arrived.
- [ ] With a Held Case, a left or right arrow key puts it back, as today.
- [ ] A tap on a spine-on Case makes it the Active Case. A tap on the Active Case picks it up.
- [ ] A sideways drag of the finger over the Shelf makes the Case under the finger the Active Case as it passes. Lifting the finger after a drag picks nothing up.
- [ ] A vertical drag scrolls the page.
- [ ] With a Held Case, a drag turns it, as today.
- [ ] Playwright covers: left and right arrows, including both ends; up and down scrolling the page; tap to activate and tap to pick up; the sideways drag; the vertical drag scrolling.
- [ ] `pnpm check` passes.

## Comments

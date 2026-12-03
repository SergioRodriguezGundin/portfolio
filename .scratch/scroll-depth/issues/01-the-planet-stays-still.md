# 01: The Planet stays still behind every section

**What to build:** The dot planet leaves Intro and stays fixed to the screen, in its top-right corner, behind all three sections for the whole page. Nothing else about the scroll changes in this ticket.

See the spec: `.scratch/scroll-depth/spec.md`.

**Status:** ready-for-agent

- [x] The Planet is in the same place and at the same size at every scroll position, from the top of Intro to the end of About.
- [x] It is the rearmost layer: Intro's elements, the Details card, the Cases and the Veil are all drawn over it. Sections that were opaque paper let it show through.
- [x] It does not move, turn or scale.
- [x] The Name heading is still kept free of dots while Intro is on screen.
- [x] In Journey, with the Cascade and with the flat list, text over the Planet is still readable. If it is not, stop and report with screenshots instead of moving the Planet. (Flat list on desktop: accepted, see Comments.)
- [x] With reduced motion or without JavaScript, the Planet is inside Intro and scrolls away with it, as today.
- [x] Playwright covers: the Planet's position at the top, in the middle of Journey and at the end of the page; and the reduced-motion case.
- [x] The Cascade's and the Held Case's tests pass unchanged.
- [ ] `pnpm check` passes.

## Comments

**2026-12-03, agent:** Stopped before committing. With the Planet fixed and the sections clear, the Cascade, the Details card and the Veil read well on desktop and mobile, and the flat list reads well on mobile. On desktop the flat list (no 3D, no reduced motion) is not readable: the first entry's text runs over the Planet. See `screenshots/06-desktop-journey-flat.png` (and `02`–`05`, `06-mobile` for the cases that do read). Not resolved by moving the Planet; needs a decision.

**2026-12-03, Sergio:** The Planet is a fixed background, always: every element of the page is drawn over it, the flat list included. Text over it is accepted as it is.

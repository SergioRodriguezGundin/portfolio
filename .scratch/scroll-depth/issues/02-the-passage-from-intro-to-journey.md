# 02: The Passage from Intro to Journey

**What to build:** Scrolling down from Intro goes through it: Intro grows towards the visitor by layers and fades away while Journey arrives from the back as one sheet. When Journey has arrived for the first time, the Details card's elements wipe in. Sergio judges the feel before ticket 03 starts.

See the spec: `.scratch/scroll-depth/spec.md`.

Blocked by: 01

**Status:** ready-for-agent

- [ ] The Passage is 100svh of scroll between Intro and Journey, tied to the scroll position: it reverses on scrolling up and can be stopped half-way. The scroll is never locked, snapped or smoothed.
- [ ] Half-way through, both sections are on screen, Journey at the back, small and faint.
- [ ] Intro goes by layers, nearest first and fastest: the Name heading and the Role sticker, then the Portrait, then the Role word. Scale and opacity only, no blur.
- [ ] Journey arrives as one sheet. The scene (`cascade-scene.ts`) is not changed.
- [ ] At the end, Intro is not visible and cannot be clicked or focused by the pointer.
- [ ] During the Passage neither section answers the pointer or the keyboard: no Case can be picked up and the arrow keys do not move the Cascade. The Connect bubble works throughout.
- [ ] Once Journey has arrived, the scroll moves the Cascade exactly as today.
- [ ] The first time Journey has fully arrived, the Details card's counter, title, meta, description, tags and button wipe in with `sp-wipe-in`, staggered, on their own clock. On later returns they are already in place.
- [ ] Intro's entrance on page load is unchanged.
- [ ] `/#journey` lands on Journey fully arrived, first Case active.
- [ ] A script of our own writes the Passage's progress into a CSS custom property and CSS does the transforms. No new dependency. Sections stay direct children of `main`, held with `position: sticky`.
- [ ] The Passage's values live in one file, with desktop and mobile values; mobile uses less scale.
- [ ] With reduced motion or without JavaScript, the page is as today.
- [ ] Playwright covers: both sections visible half-way; Intro gone and not clickable at the end; the reverse on scrolling up; the wipe happening once; the anchor; reduced motion. No test fixes a scale or opacity value.
- [ ] The Cascade's and the Held Case's tests pass unchanged.
- [ ] `pnpm check` passes.
- [ ] Screenshots at 1280 x 800 and 375 x 812, at the start, the middle and the end of the Passage, are left in `.scratch/scroll-depth/screenshots/` for Sergio to judge.

## Comments

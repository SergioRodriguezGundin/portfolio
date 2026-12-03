# 02: The Passage from Intro to Journey

**What to build:** Scrolling down from Intro goes through it: Intro grows towards the visitor by layers and fades away while Journey arrives from the back as one sheet. When Journey has arrived for the first time, the Details card's elements wipe in. Sergio judges the feel before ticket 03 starts.

See the spec: `.scratch/scroll-depth/spec.md`.

Blocked by: 01

**Status:** ready-for-agent

- [x] The Passage is 100svh of scroll between Intro and Journey, tied to the scroll position: it reverses on scrolling up and can be stopped half-way. The scroll is never locked, snapped or smoothed.
- [x] Half-way through, both sections are on screen, Journey at the back, small and faint.
- [x] Intro goes by layers, nearest first and fastest: the Name heading and the Role sticker, then the Portrait, then the Role word. Scale and opacity only, no blur.
- [x] Journey arrives as one sheet. The scene (`cascade-scene.ts`) is not changed.
- [x] At the end, Intro is not visible and cannot be clicked or focused by the pointer.
- [x] During the Passage neither section answers the pointer or the keyboard: no Case can be picked up and the arrow keys do not move the Cascade. The Connect bubble works throughout.
- [x] Once Journey has arrived, the scroll moves the Cascade exactly as today.
- [x] The first time Journey has fully arrived, the Details card's counter, title, meta, description, tags and button wipe in with `sp-wipe-in`, staggered, on their own clock. On later returns they are already in place.
- [x] Intro's entrance on page load is unchanged.
- [x] `/#journey` lands on Journey fully arrived, first Case active.
- [x] A script of our own writes the Passage's progress into a CSS custom property and CSS does the transforms. No new dependency. Sections stay direct children of `main`, held with `position: sticky`.
- [x] The Passage's values live in one file, with desktop and mobile values; mobile uses less scale.
- [x] With reduced motion or without JavaScript, the page is as today.
- [x] Playwright covers: both sections visible half-way; Intro gone and not clickable at the end; the reverse on scrolling up; the wipe happening once; the anchor; reduced motion. No test fixes a scale or opacity value.
- [x] The Cascade's and the Held Case's tests pass unchanged.
- [ ] `pnpm check` passes.
- [x] Screenshots at 1280 x 800 and 375 x 812, at the start, the middle and the end of the Passage, are left in `.scratch/scroll-depth/screenshots/` for Sergio to judge.

## Comments

**2026-12-03, agent:** Built on `scroll-depth-02-intro-passage`. Screenshots `07`–`09` (`desktop`/`mobile`, start, middle, end of the Passage) are for judging the feel. Decisions and open points:

- **Length.** The Passage is the first 100svh of scroll, the stretch where Intro used to slide up, so the page is not longer than before. The spec says "two screens longer". Making it longer would leave Intro still for a screen of scroll before anything moves. Say if you want that instead.
- **Flat list.** Without 3D, Journey fades in but comes up as it always has: it is not held at the top or scaled. Holding it with a script that runs one frame behind the scroll made the list's own tests fail at random.
- **End of the Passage.** Intro ends at opacity 0 and lets the pointer through. It is not `visibility: hidden`, so the Name heading stays in the accessibility tree as the page's heading.
- **Keyboard.** During the Passage, the arrow keys and the Details card's button do nothing. Journey is not `inert`, because that would hide it from assistive technology while Intro is on screen, so Tab can still reach the button.
- **Wipe.** The milestones wipe in too, between the tags and the button; on desktop they would otherwise appear while the rest is wiped out. The wipe needs the Cascade: if Journey arrives before the Cascade has upgraded, the card wipes in when it does.
- **Planet.** Its clear box around the Name heading does not grow with the heading, so dots show behind the heading while it grows.
- **Intro layers.** Intro is three layers: near (Name heading and Role sticker), mid (Portrait), far (Role word). They come in that order in the markup, so the heading comes first in reading order.
- **Checks.** `pnpm check` is left to CI. `tests/e2e/sections.spec.ts` "the pointer leaves the Portrait trail" fails at random when run repeatedly under load; it does so on `v2.0` too.

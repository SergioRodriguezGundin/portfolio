# 03: The ring wipes in after the Loading screen and steps aside in Journey on a narrow screen

**What to build:** The Connect ring makes an entrance and gives way where there is no room for it. It comes in with the design system's wipe once the Loading screen leaves. Below 768px wide it steps aside while Journey is on screen, where the Details card takes the foot of the screen, and comes back in Intro and in About.

See the spec: `.scratch/connect-ring/spec.md` (With the rest of the page).

**Blocked by:** 01 (The Connect ring replaces the old Connect bubble).

**Status:** ready-for-agent

- [ ] When the Loading screen leaves, the ring wipes in from left to right with the design system's easing and duration.
- [ ] With reduced motion it is simply there, with no wipe.
- [ ] Below 768px wide the ring is on screen in Intro, is gone while Journey is on screen, and is back in About.
- [ ] While it is aside it cannot be reached with the keyboard or by assistive technology, and takes no tap.
- [ ] It leaves and comes back with the wipe, not with a cut. With reduced motion, with a cut.
- [ ] At 768px wide and more it stays over every section, Journey included.
- [ ] The Details card's button and its strip can be tapped along their whole width in Journey on a narrow screen.
- [ ] Playwright covers check 5 of the spec.
- [ ] `pnpm check` passes.

## Comments

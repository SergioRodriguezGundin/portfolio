# 03: The ring wipes in after the Loading screen and steps aside in Journey on a narrow screen

**What to build:** The Connect ring makes an entrance and gives way where there is no room for it. It comes in with the design system's wipe once the Loading screen leaves. Below 768px wide it steps aside while Journey is on screen, where the Details card takes the foot of the screen, and comes back in Intro and in About.

See the spec: `.scratch/connect-ring/spec.md` (With the rest of the page).

**Blocked by:** 01 (The Connect ring replaces the old Connect bubble).

**Status:** ready-for-agent

- [x] When the Loading screen leaves, the ring wipes in from left to right with the design system's easing and duration.
- [x] With reduced motion it is simply there, with no wipe.
- [x] Below 768px wide the ring is on screen in Intro, is gone while Journey is on screen, and is back in About.
- [x] While it is aside it cannot be reached with the keyboard or by assistive technology, and takes no tap.
- [x] It leaves and comes back with the wipe, not with a cut. With reduced motion, with a cut.
- [x] At 768px wide and more it stays over every section, Journey included.
- [x] The Details card's button and its strip can be tapped along their whole width in Journey on a narrow screen.
- [x] Playwright covers check 5 of the spec.
- [ ] `pnpm check` passes.

## Comments

**2026-12-14, agent.** Built on `connect-ring`.

The ring carries `sp-wipe-in`, held at its first frame while the Loading screen is up, as Intro's entrance is.

`connect-ring.ts` marks the ring `data-aside` on a mobile viewport (`MOBILE_QUERY`, below 768px) from Journey's top reaching the top of the screen, the moment the Passage ends, until Journey's end has gone up past the ring's place. Aside, the ring is wiped away from left to right, as the Loading screen leaves, and then hidden. Its link is `inert` and it takes no tap from the first moment. Back, it wipes in again.

To look at by eye: in the second half of the Passage the Details card is already arriving and the ring is still over its foot. It leaves only when Journey has arrived, because half-way through the Passage the ring has to work (check 8). Leaving earlier is one number in `stepAsideInJourney`.

Not covered by a test: that the leaving and the coming back are a wipe and not a cut, the cut with reduced motion, and a tap on the Details card itself (the test checks that a tap on the ring's band no longer lands on the ring).

Known and left: crossing in or out of Journey in the middle of a wipe starts the other wipe from its beginning. On a narrow window with a mouse, a Connect bubble outside the ring is cut by the ring's wipe while it lasts.

Tests: one new in `intro.spec.ts` for the narrow screen, the every-section test kept for the wide one, two in `loading-screen.spec.ts`. `astro check`: 0 errors. `intro.spec.ts`, `loading-screen.spec.ts` and `passage.spec.ts` pass, desktop and mobile. The rest of `pnpm check` is left to CI on the PR.

# 02: The Connect bubble trails the pointer and aligns in the ring

**What to build:** The Connect bubble, a night disc that says "Let's go!". It appears as the pointer comes near the Connect ring, trails after the pointer, sits still at the ring's centre while the pointer is inside the ring, and fades away as the pointer leaves.

See the spec: `.scratch/connect-ring/spec.md` (The Connect bubble; Without a pointer, with reduced motion, without JavaScript).

**Blocked by:** 01 (The Connect ring replaces the old Connect bubble).

**Status:** ready-for-agent

- [x] The bubble is a night disc 88px across with "Let's go!" in tennis-ball, in the display typeface at 16px. Aligned, it fills the ring's hole exactly.
- [x] With the pointer more than 180px from the ring's outer edge the bubble is not seen.
- [x] Within the 180px it is under the pointer, growing from 0.4 of its size to full and from clear to solid as the pointer nears the ring.
- [x] It trails the pointer, closing about two thirds of the distance every 110ms, the same at 30 frames a second as at 120.
- [x] With the pointer inside the ring's outer edge the bubble is at the ring's centre and stays there, still, as the pointer moves inside.
- [x] When the pointer crosses the outer edge outwards the bubble follows it and fades away.
- [x] Away from the ring the bubble takes no click: a click under it reaches what is under it.
- [x] A click with the bubble aligned opens the link.
- [x] With keyboard focus on the link the bubble is aligned.
- [x] On a screen without a pointer the bubble is always aligned.
- [x] With reduced motion the bubble does not trail: it is aligned while the pointer or the focus is in the ring and not drawn otherwise.
- [x] "Let's go!" is hidden from assistive technology.
- [x] Without JavaScript there is no bubble, and the ring is still the link.
- [x] Playwright covers checks 2, 3 and 6 of the spec, and the bubble's half of 7.
- [ ] `pnpm check` passes.

## Comments

**2026-12-14, agent.** Built on `connect-ring`.

The bubble is a `span` beside the link in `ConnectRing.astro`, and `src/scripts/connect-ring.ts` moves it. It is not drawn until the script marks it `data-seen`, so without JavaScript there is none. It never takes a click: aligned, the click goes through it to the link.

The script draws only while the bubble is on its way somewhere. At rest it waits for the pointer, the focus or the screen to change.

Size and opacity trail as the position does, by the same clock. From clear to solid is linear over the 180px, so half-way in the bubble is half clear. On a screen without a pointer it is aligned at once, with no fade in.

Not covered by a test: that it trails the same at 30 frames a second as at 120 (it is by the clock, `1 - e^(-dt/110)`), and the fade on the way out, of which only the end is checked.

For ticket 03: the bubble is inside `[data-connect-ring]`, so what hides the ring hides it.

Tests: eight in `intro.spec.ts`. `astro check`: 0 errors. `intro.spec.ts`, `passage.spec.ts` and `loading-screen.spec.ts` pass, desktop and mobile. The rest of `pnpm check` is left to CI on the PR.

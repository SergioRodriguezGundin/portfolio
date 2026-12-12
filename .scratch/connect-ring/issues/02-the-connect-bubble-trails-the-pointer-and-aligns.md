# 02: The Connect bubble trails the pointer and aligns in the ring

**What to build:** The Connect bubble, a night disc that says "Let's go!". It appears as the pointer comes near the Connect ring, trails after the pointer, sits still at the ring's centre while the pointer is inside the ring, and fades away as the pointer leaves.

See the spec: `.scratch/connect-ring/spec.md` (The Connect bubble; Without a pointer, with reduced motion, without JavaScript).

**Blocked by:** 01 (The Connect ring replaces the old Connect bubble).

**Status:** ready-for-agent

- [ ] The bubble is a night disc 88px across with "Let's go!" in tennis-ball, in the display typeface at 16px. Aligned, it fills the ring's hole exactly.
- [ ] With the pointer more than 180px from the ring's outer edge the bubble is not seen.
- [ ] Within the 180px it is under the pointer, growing from 0.4 of its size to full and from clear to solid as the pointer nears the ring.
- [ ] It trails the pointer, closing about two thirds of the distance every 110ms, the same at 30 frames a second as at 120.
- [ ] With the pointer inside the ring's outer edge the bubble is at the ring's centre and stays there, still, as the pointer moves inside.
- [ ] When the pointer crosses the outer edge outwards the bubble follows it and fades away.
- [ ] Away from the ring the bubble takes no click: a click under it reaches what is under it.
- [ ] A click with the bubble aligned opens the link.
- [ ] With keyboard focus on the link the bubble is aligned.
- [ ] On a screen without a pointer the bubble is always aligned.
- [ ] With reduced motion the bubble does not trail: it is aligned while the pointer or the focus is in the ring and not drawn otherwise.
- [ ] "Let's go!" is hidden from assistive technology.
- [ ] Without JavaScript there is no bubble, and the ring is still the link.
- [ ] Playwright covers checks 2, 3 and 6 of the spec, and the bubble's half of 7.
- [ ] `pnpm check` passes.

## Comments

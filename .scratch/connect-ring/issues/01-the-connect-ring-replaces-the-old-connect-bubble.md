# 01: The Connect ring replaces the old Connect bubble

**What to build:** The "Let's connect" circle and its two links go. In their place, at the bottom right of the screen over every section, is the Connect ring: a tennis-ball band with "feel free to contact me" turning on it, which is one link to Sergio's LinkedIn. There is no Connect bubble yet.

See the spec: `.scratch/connect-ring/spec.md` (The Connect ring, The link, Implementation notes).

**Status:** ready-for-agent

- [x] The ring is 136px across, fixed `space-6` from the bottom and the right of the screen, over Intro, Journey and About.
- [x] It is a tennis-ball band 22px wide with the hard shadow, around an empty circle 88px across that the page shows through.
- [x] "feel free to contact me" runs on the band twice, in night, Karla 700 at 12px, lowercase, with a smiling face drawn in night squares between the two. No emoji.
- [x] The text and the faces turn clockwise, one turn in 16 seconds, at a steady pace. The band and its shadow do not turn.
- [x] With reduced motion the text does not turn.
- [x] Below 640px wide the ring is drawn at 0.8 of its size, `space-4` from both edges.
- [x] The whole circle is one link, named "Contact me on LinkedIn", to his LinkedIn profile, opening in a new tab. The turning text is hidden from assistive technology.
- [x] With keyboard focus the link shows the 2px ultramarine outline.
- [x] There is no Email link.
- [x] While the Loading screen is up the ring is behind it and out of reach of the keyboard.
- [x] The old bubble's files and names are gone: `ConnectBubble.astro`, `connect-bubble.ts`, `data-connect-bubble`. No class is named `ring`.
- [x] Playwright covers checks 1, 4, 8 and 9 of the spec, and the reduced-motion half of 7 that is about the text. The old Connect bubble tests are gone.
- [ ] `pnpm check` passes.

## Comments

**2026-12-13, agent.** Built on `connect-ring`.

`ConnectRing.astro` is markup and CSS alone, with no script: the band is a stroked circle, the text runs twice on a circular path, the faces are squares at the two gaps. The hard shadow is a drop shadow on the band, so it does not turn. `loading-screen.ts` now reads `data-connect-ring` to put it out of reach.

Below 640px the ring is 0.8 of its size by its box, so its shadow is 4px there, not 5px.

Tests: six in `intro.spec.ts` (the link, the text, every section, turning, still with reduced motion, focus), one in `passage.spec.ts`, and the ring added to the Loading screen's reach test. `astro check`: 0 errors. Those tests: 16 passed, desktop and mobile. The rest of `pnpm check` is left to CI on the PR.

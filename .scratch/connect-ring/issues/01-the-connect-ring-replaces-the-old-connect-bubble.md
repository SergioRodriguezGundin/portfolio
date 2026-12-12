# 01: The Connect ring replaces the old Connect bubble

**What to build:** The "Let's connect" circle and its two links go. In their place, at the bottom right of the screen over every section, is the Connect ring: a tennis-ball band with "feel free to contact me" turning on it, which is one link to Sergio's LinkedIn. There is no Connect bubble yet.

See the spec: `.scratch/connect-ring/spec.md` (The Connect ring, The link, Implementation notes).

**Status:** ready-for-agent

- [ ] The ring is 136px across, fixed `space-6` from the bottom and the right of the screen, over Intro, Journey and About.
- [ ] It is a tennis-ball band 22px wide with the hard shadow, around an empty circle 88px across that the page shows through.
- [ ] "feel free to contact me" runs on the band twice, in night, Karla 700 at 12px, lowercase, with a smiling face drawn in night squares between the two. No emoji.
- [ ] The text and the faces turn clockwise, one turn in 16 seconds, at a steady pace. The band and its shadow do not turn.
- [ ] With reduced motion the text does not turn.
- [ ] Below 640px wide the ring is drawn at 0.8 of its size, `space-4` from both edges.
- [ ] The whole circle is one link, named "Contact me on LinkedIn", to his LinkedIn profile, opening in a new tab. The turning text is hidden from assistive technology.
- [ ] With keyboard focus the link shows the 2px ultramarine outline.
- [ ] There is no Email link.
- [ ] While the Loading screen is up the ring is behind it and out of reach of the keyboard.
- [ ] The old bubble's files and names are gone: `ConnectBubble.astro`, `connect-bubble.ts`, `data-connect-bubble`. No class is named `ring`.
- [ ] Playwright covers checks 1, 4, 8 and 9 of the spec, and the reduced-motion half of 7 that is about the text. The old Connect bubble tests are gone.
- [ ] `pnpm check` passes.

## Comments

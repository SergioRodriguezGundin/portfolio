# 03: Physical glass

**What to build:** The Case's clear plastic is a physical material that transmits and refracts what is behind it, as ADR 0001 now records, with a fallback for phones that cannot keep the Cascade smooth.

See the spec: `.scratch/ps1-case/spec.md` and `docs/adr/0001-realistic-cases-and-brand-coloured-covers.md`.

**Blocked by:** 02 (The Cascade draws the modelled Case).

**Status:** ready-for-agent

- [ ] The lid and the back shell use a colourless physical glass: transmission, IOR 1.58, 1.2 mm thick.
- [ ] A Cover seen through the glass keeps its brand colour untinted where no reflection falls on it; checked by sampling a pixel.
- [ ] The frame rate on a phone is measured. If the Cascade is not smooth there, the phone uses glass that only adds reflections, and the comments say how that was decided.
- [ ] `pnpm check` passes.

## Comments

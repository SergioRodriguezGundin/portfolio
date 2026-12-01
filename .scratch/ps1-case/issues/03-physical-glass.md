# 03: Physical glass

**What to build:** The Case's clear plastic is a physical material that transmits and refracts what is behind it, as ADR 0001 now records, with a fallback for phones that cannot keep the Cascade smooth.

See the spec: `.scratch/ps1-case/spec.md` and `docs/adr/0001-realistic-cases-and-brand-coloured-covers.md`.

**Blocked by:** 02 (The Cascade draws the modelled Case).

**Status:** ready-for-human

- [x] The lid and the back shell use a colourless physical glass: transmission, IOR 1.58, 1.2 mm thick.
- [x] A Cover seen through the glass keeps its brand colour untinted where no reflection falls on it; checked by sampling a pixel.
- [ ] The frame rate on a phone is measured. If the Cascade is not smooth there, the phone uses glass that only adds reflections, and the comments say how that was decided.
- [x] `pnpm check` passes.

## Comments

**2026-11-30, agent.** Built on `ps1-case`, on top of ticket 02's uncommitted work. Not committed yet.

- The lid and the back shell are a `MeshPhysicalMaterial` with transmission 1, IOR 1.58, thickness 0.012 scene units (1.2 mm), white and with roughness 0. The reflections-only glass from ticket 02 is kept as the fallback.
- The studio's reflections are 2.5 times brighter on the glass, which puts them at about the strength the old glass had. Sergio's call if they should be fainter or stronger: `GLASS_STUDIO_BRIGHTNESS` in `cascade-scene.ts`.
- three.js softens what shows through glass by about a pixel. On a screen with a pixel ratio of 1 the Cover's type was visibly blurred, so the pass that the glass reads from is always drawn at a pixel ratio of 2. Screens that already have 2 pay nothing extra.
- Untinted: Fanship's brand colour is 56, 91, 143 and reads 56, 89, 140 through the glass where no reflection falls, on desktop and mobile. A Playwright test samples that pixel and allows 4 levels per channel. Under a reflection the same Cover reads 112, 130, 167.
- Screenshots: `screenshots/07-glass-desktop.png` (1280 x 800), `screenshots/08-glass-mobile.png` (375 x 812), both from headless Chrome at a pixel ratio of 1.

The frame rate on a phone: **not measured, and the box is left open.** No phone was available to the agent, headless Chrome draws in software, and the app's browser pane was hidden, which caps it at 30 frames a second whatever is drawn. So there is no frame rate here worth writing down, for a phone or for the desktop.

What was built in its place is a decision made on each device, not once by hand:

- While the Cascade moves, the scene takes the median time of 30 frames in a row. Over 25 ms, the Cascade is not smooth and the fallback glass goes on trial for the next 30 frames of motion.
- The fallback is kept only if its median frame time is 80% of the physical glass's or less. Otherwise the physical glass comes back for good. That second step is there because some browsers cap the frame rate themselves (the hidden pane did, and a phone saving battery does); with the cap the fallback is no faster, and dropping the glass would gain nothing. Seen working in the capped pane: physical, then reflections, then physical again.
- It applies to any device, not only phones: a slow laptop falls back the same way.
- The canvas says which glass is in use: `data-glass="physical"` or `"reflections"`.
- The case where the fallback is kept has not been seen running, since nothing here was slow because of the glass.

Left for Sergio: open the site on a real phone, move through the Cascade and see whether it is smooth and which glass it ends on. The numbers 25 ms and 80% are first guesses until then.

`pnpm check`: types pass, 100 Playwright tests pass. Run on port 4339 with a temporary config, because another session's dev server was holding 4322.

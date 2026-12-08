# 06: Each project's seed in the settings panel

**What to build:** In the `?settings` panel, Sergio changes the seed of the Held Case's project and sees its Disc stickers placed anew, so he can pick a good Disc for each project.

See the spec: `.scratch/disc-stickers/spec.md`.

**Blocked by:** 04 (Portal, Window and Banner Disc stickers, and the ornaments).

**Status:** ready-for-agent

- [ ] The six seeds are settings in `cascade-settings.ts`, one per project, with the rest of the settings.
- [ ] The panel has a control for each project's seed, and a way to step to the next seed.
- [ ] Changing the seed of the Held Case's project recomposes its Disc stickers at once, with the Case open.
- [ ] The panel's copy of the settings includes the seeds, like its other values.
- [ ] Without `?settings`, nothing of this is on the page.
- [ ] The settings panel's Playwright tests cover changing a seed.
- [ ] `pnpm check` passes.

## Comments

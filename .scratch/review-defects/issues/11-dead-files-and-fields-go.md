# 11: Dead files and fields go

**What to build:** The repository carries things nothing uses: images from the old site, project fields no component reads, path aliases, a duplicate script, and a version number from before v2.0. They go, and the site builds and looks the same.

**Blocked by:** None (can start immediately).

**Status:** ready-for-agent

- [x] The ten loose images in the public images folder that nothing references are deleted (audience, flag, flame, hand, location, pinned, rocket, thunder, trophy, sergio). Check each with a search first; the portrait, the preview image and the project folders stay.
- [x] The CV PDF stays: it may be linked from outside the repository.
- [x] The project schema no longer has the project URL or the milestone icon, and the project files no longer carry them.
- [x] The path aliases nothing imports through are removed from the TypeScript config.
- [x] The `start` script, a duplicate of `dev`, is removed, and the package version is 2.0.0.
- [ ] `pnpm check` passes in CI.

## Comments

**2026-12-22, agent.** The ten images had no reference anywhere in the repository and are deleted; the CV PDF stays. `url` and the milestone `icon` are out of the schema and of the five project files that carried them (Fanship had neither). The `@pages` and `@assets` aliases are gone; `@layouts`, `@components` and `@styles` are imported through and stay. `start` is removed and the version is 2.0.0. The types pass, and the production build, made before and after, is the same byte for byte in its 54 files but for the ten images. The last box waits for CI.

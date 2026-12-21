# 11: Dead files and fields go

**What to build:** The repository carries things nothing uses: images from the old site, project fields no component reads, path aliases, a duplicate script, and a version number from before v2.0. They go, and the site builds and looks the same.

**Blocked by:** None (can start immediately).

**Status:** ready-for-agent

- [ ] The ten loose images in the public images folder that nothing references are deleted (audience, flag, flame, hand, location, pinned, rocket, thunder, trophy, sergio). Check each with a search first; the portrait, the preview image and the project folders stay.
- [ ] The CV PDF stays: it may be linked from outside the repository.
- [ ] The project schema no longer has the project URL or the milestone icon, and the project files no longer carry them.
- [ ] The path aliases nothing imports through are removed from the TypeScript config.
- [ ] The `start` script, a duplicate of `dev`, is removed, and the package version is 2.0.0.
- [ ] `pnpm check` passes in CI.

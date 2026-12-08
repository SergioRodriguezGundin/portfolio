# 01: Each project's key ideas, listed in its Details card

**What to build:** Every project names up to three key ideas in its content file, and its Details card lists them as real text.

See the spec: `.scratch/disc-stickers/spec.md`.

**Blocked by:** nothing.

**Status:** ready-for-agent

- [ ] The projects' schema has a `discStickers` list: one to three entries, each of one to four words and 24 characters at most. An entry that breaks this fails the build.
- [ ] The six projects carry the starting content in the spec's table.
- [ ] The Details card of the Active Case lists its project's ideas as text, in the design system's type and palette colours.
- [ ] A screen reader reads the list as a list, with a name that says what it is.
- [ ] The list changes with the Active Case, like the rest of the Details card.
- [ ] A Playwright test checks the list for two projects.
- [ ] `pnpm check` passes.

## Comments

# 04: The Sheen follows the pointer over the open Case

**What to build:** While the Case is open, moving the pointer shifts the Sheen as if the visitor tilted the Disc in the hand.

See the spec: `.scratch/disc/spec.md`.

**Blocked by:** 03 (The Sheen, changing with the angle).

**Status:** ready-for-agent

- [ ] With the Case open, the wedges turn about the Disc's centre as the pointer moves sideways: about 30 degrees from one side of the scene to the other.
- [ ] The wedges shift between green, violet and blue as the pointer moves up and down.
- [ ] The Sheen eases after the pointer; it does not jump.
- [ ] When the pointer leaves the scene, the Sheen eases back to rest.
- [ ] The Sheen follows a mouse only. With touch or a pen it stays as ticket 03 left it.
- [ ] The Sheen does not follow the pointer while the Case is closed, or in the Cascade.
- [ ] The Disc itself does not move, and neither does the open Case.
- [ ] The Sheen's travel with the pointer and its strength are in the `?settings` panel.
- [ ] Playwright covers: the two settings exist in the panel, and opening a Case with the pointer moving raises no console error.
- [ ] `pnpm check` passes.

## Comments

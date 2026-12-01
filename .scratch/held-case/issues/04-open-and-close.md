# 04: Open and close the Held Case

**What to build:** A click on the Held Case opens it like a book: one full turn while the lid opens to about 175 degrees, with the Disc on the tray to the right. Another click closes it.

See the spec: `.scratch/held-case/spec.md`.

**Blocked by:** 01 (One GLB with the interior), 02 (Pick the Active Case up and put it back).

**Status:** ready-for-agent

- [ ] A click on the Held Case opens it; `data-case` becomes `open` when the opening ends.
- [ ] From the front, the Case makes one full turn while the lid, with the Cover booklet, opens to about 175 degrees. Starting time: 2.3 s.
- [ ] A Case that was left turned comes to the front the short way and then opens.
- [ ] The open Case moves right and shrinks so the whole spread sits centred on the stage.
- [ ] The detailed tray, the hub and the Disc are drawn for the Held Case only. The Disc is plain silver and does not move.
- [ ] A click on the open Case closes it and leaves it held. Starting time: 1.95 s.
- [ ] A click during the opening is kept: the Case closes when the opening ends.
- [ ] Putting an open Case back closes it on the way, in one gesture; scrolling, an arrow key or Esc reverse a running animation from where it is.
- [ ] An open Case does not turn with a drag.
- [ ] The Case never opens on its own.
- [ ] The glass fallback still works: the frame-time judgement is not thrown off by the opening.
- [ ] Playwright covers: open, close, and put back from open.
- [ ] `pnpm check` passes.

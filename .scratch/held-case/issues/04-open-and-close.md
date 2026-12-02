# 04: Open and close the Held Case

**What to build:** A click on the Held Case opens it like a book: one full turn while the lid opens to about 175 degrees, with the Disc on the tray to the right. Another click closes it.

See the spec: `.scratch/held-case/spec.md`.

**Blocked by:** 01 (One GLB with the interior), 02 (Pick the Active Case up and put it back).

**Status:** ready-for-human

- [x] A click on the Held Case opens it; `data-case` becomes `open` when the opening ends.
- [x] From the front, the Case makes one full turn while the lid, with the Cover booklet, opens to about 175 degrees. Starting time: 2.3 s.
- [x] A Case that was left turned comes to the front the short way and then opens.
- [x] The open Case moves right and shrinks so the whole spread sits centred on the stage.
- [x] The detailed tray, the hub and the Disc are drawn for the Held Case only. The Disc is plain silver and does not move.
- [x] A click on the open Case closes it and leaves it held. Starting time: 1.95 s.
- [x] A click during the opening is kept: the Case closes when the opening ends.
- [x] Putting an open Case back closes it on the way, in one gesture; scrolling, an arrow key or Esc reverse a running animation from where it is.
- [x] An open Case does not turn with a drag.
- [x] The Case never opens on its own.
- [x] The glass fallback still works: the frame-time judgement is not thrown off by the opening.
- [x] Playwright covers: open, close, and put back from open.
- [x] `pnpm check` passes.

## Comments

**2026-12-01, agent.** Built on `held-case`.

How it works:

- The scene has `open()`, `close()` and `state` (`cascade`, `held`, `opening`, `open`, `closing`), which replaces `holding`. `data-case` keeps its three values: it says `open` from the end of the opening to the end of the closing.
- Each Case's lid and Cover booklet hang from a group at the hinge. The interior is one set of meshes, put in whichever Case is out of the Cascade in place of its plain tray, so the Cases in the Cascade draw what they drew.
- The open pose is worked out, not a constant: the hinge at the centre of the stage, and the size the spread needs to take 82% of the stage's width, never larger than the held size. At 1280 x 800 it does not shrink; at 800 x 900 and 375 x 812 it does.
- A Case left turned comes to the front in about half a second, then opens.
- Any click during the opening is kept, wherever it lands: mid-turn the Case is edge-on and cannot be aimed at.
- A click during the closing opens the Case again from where it is.
- An open Case put back closes on the way in 0.9 s, unmaking its full turn. The spec gives no time for this.

For Sergio to judge:

- On desktop the Details card covers the right half of the Disc until ticket 05 moves the card to the left.
- The lid stops at 175 degrees, so it slants towards the viewer and is drawn about 16% taller than the tray.
- The Held Case now moves by the clock, not by frames: the pick-up, the opening and the closing take their time however slow the frames are. This changes ticket 02's pick-up too. After a tab is left in the background, a move in progress ends in one frame.
- "The glass fallback still works": I left the frame-time judgement as it was. It counts the frames of the opening as it counts those of the pick-up, so a device that is slow with a Case held falls back to the cheaper glass, and the open Case's lid is drawn with whichever glass is in use. I first left the Held Case's frames out of the judgement and undid it: a device slow only with a Case held then kept the physical glass. What is not solved: a trial can compare frames of the Cascade with frames of a Held Case, which cost more. Say if you meant something else by this line.
- A Case picked up again while it is closing on its way back says `held` while its lid is still shutting.

Not covered by a test: the full turn, the 175 degrees, the fit, the interior, an arrow key from open, and reversing a running animation. The opening was checked by eye at 1280 x 800, 800 x 900 and 375 x 812, with frames at 0.6, 1.0, 1.4 and 1.8 s of it. After that check, review found that an open Case put back flipped half-way instead of unmaking its turn; the fix was not looked at again on screen.

`pnpm check`: 0 type errors, 153 Playwright tests pass, 1 skipped (the cursor test, on mobile). It takes 11.8 minutes here. CI's limit is 15 minutes, and the `check` run of the last three PRs on this branch was cancelled.

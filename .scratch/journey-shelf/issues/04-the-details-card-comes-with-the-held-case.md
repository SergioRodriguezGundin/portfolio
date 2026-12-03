# 04: The Details card comes with the Held Case

**What to build:** The Details card is on screen only while a Case is held, always on the right, with the Held Case on the left, closed or open. The button that takes the Case through its states moves out of the card to under the Shelf.

See the spec: `.scratch/journey-shelf/spec.md`. The reference for the open Case beside the text is the video named there, from second 17 on.

Blocked by: 02

**Status:** ready-for-agent

- [ ] With every Case on the Shelf, the Details card is not on screen. Its entries stay in the accessibility tree.
- [ ] The card appears when a Case is picked up and goes when it is put back, together with the Veil. It does not wipe in on Journey's arrival.
- [ ] The card's content is as today, counter included.
- [ ] From 768px up, the Held Case stands in the left part of the stage, about 60% of its width, and the card is on the right.
- [ ] The card stays on the right while the Case lies open. The open Case's whole spread, lid and tray with the Disc, fits in the left part and is not covered by the card.
- [ ] Below 768px the card is at the bottom in its compact form, as today, with the Held Case centred above it, closed or open.
- [ ] The button (Pick up, Open, Put back) is outside the card, centred under the Shelf, and visible and working in every state. It is not covered by the Veil, the Held Case or the card, at 1280 x 800 and at 375 x 812.
- [ ] The first time Journey arrives, the button wipes in after the Marquee's items.
- [ ] Playwright covers: the card hidden on the Shelf and visible with a Held Case; the card on the right with the Case closed and open; the button visible and working in every state; the mobile layout. `held-case.spec.ts` changes only where it expects the card on the left or reaches a Case by scrolling.
- [ ] `pnpm check` passes.
- [ ] Screenshots at 1280 x 800 and 375 x 812, with the Case held and with it open, are left in `.scratch/journey-shelf/screenshots/` for Sergio to judge.

## Comments

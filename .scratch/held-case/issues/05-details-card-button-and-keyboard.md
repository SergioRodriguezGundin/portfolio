# 05: The Details card moves left, with a button and the keyboard

**What to build:** When the Case opens, the Details card moves from the right to a fixed column on the left, over the open lid. The card gains a button that takes the Case through its states, so the feature works without a pointer.

See the spec: `.scratch/held-case/spec.md`.

**Blocked by:** 04 (Open and close the Held Case).

**Status:** ready-for-human

- [x] While the Case is in the Cascade or held and closed, the Details card is where it is today.
- [x] As the opening ends, the card moves to a fixed column on the left with its current size and style; it moves back as the Case closes.
- [x] The card's position does not depend on the scene: the open pose is tuned so the lid sits behind it.
- [x] The card has a real button. Its label is "Pick up" in the Cascade, "Open" when the Case is held and closed, and "Put back" when it is open.
- [x] The button does what its label says, and keeps focus as its label changes.
- [x] Esc puts the Case back from either state.
- [x] The button is not rendered in the flat list (reduced motion, or no 3D).
- [x] Presses on the card are still the card's own: its text can be selected and they do not put the Case back.
- [x] Playwright covers the whole path with the keyboard only.
- [x] `pnpm check` passes.

## Comments

**2026-12-01, agent.** Built on `held-case`.

How it works:

- The scene calls back with each new `state` as it is entered. Journey uses it for the button's label and for `data-open` on the stage, which is there only while the state is `open`.
- The Details card's column is CSS alone. The open pose already has the hinge at the centre of the stage and the lid to its left, so the column ends 24px short of the centre: `left: calc(50% - card width - 24px)`. The open pose was not changed.
- The button is in the markup, hidden, and the script labels and shows it when the Cascade is built. In the flat list it stays hidden, so it is not drawn and assistive technology does not see it.
- The button always says what the next press does. So it goes ahead of `data-case`: it says "Put back" from the start of the opening, and a press then reverses the opening; it says "Open" from the start of a closing, and a press then opens the Case again from where it is.
- The Details card slides in 900 ms, the design system's time, and starts back as soon as the Case starts to close or is put back.

For Sergio to judge:

- "A fixed column on the left" is beside the centre, not at the left edge of the stage. At the left edge the Details card covered only the outer part of the lid, with 200px of lid between it and the tray at 1280 x 800. Beside the hinge it lies on the lid like the booklet. The lid is wider than the Details card on any screen taller than about 630px, so a strip of lid shows to its left: about 90px at 1280 x 800.
- The Details card is taller than the lid: 700px against about 420px at 1280 x 800.
- The button is the design system's primary button, at the bottom left of the Details card.
- On mobile the button makes the compact Details card about 50px taller, so it covers more of the screen: its top is at 315px of 812. Ticket 06 is where the mobile layout is settled.
- Tab to the button scrolls the page until the button is in view. The stage ends up pinned, but the Active Case can change on the way: from the top of the page at 1280 x 800 it became the second one.

Not covered by a test: that the Details card's text can be selected; a press on the button during the opening or the closing (drawn in software, a frame takes about 1.5 s here, so a second press never arrives in time); that the Details card starts back before the Case has closed. The open pose was checked by eye at 1280 x 800 only.

Review found, and this fixes: the button did nothing during the opening, and said "Put back" on a Case picked up again while it was closing on its way back.

`pnpm check`, run once in full: 0 type errors, 161 Playwright tests pass, 2 fail, 3 skipped, in 13.4 minutes. The two that failed, on desktop, pass when run on their own, twice each: "the Details card stays where it is, and a press on it is its own" (new; its wait for the Details card's position is now 45 s, not 15 s) and "a second click during the opening is kept" (ticket 04's). The line above stays unticked until a full run passes.

**2026-12-02, agent.** A full `pnpm check` passed on `held-case` with tickets 06 and 07 on top: 0 type errors, 180 Playwright tests pass, 8 skipped, in 16.7 minutes. The line above is ticked.

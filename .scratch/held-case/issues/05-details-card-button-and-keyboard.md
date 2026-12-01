# 05: The Details card moves left, with a button and the keyboard

**What to build:** When the Case opens, the Details card moves from the right to a fixed column on the left, over the open lid. The card gains a button that takes the Case through its states, so the feature works without a pointer.

See the spec: `.scratch/held-case/spec.md`.

**Blocked by:** 04 (Open and close the Held Case).

**Status:** ready-for-agent

- [ ] While the Case is in the Cascade or held and closed, the Details card is where it is today.
- [ ] As the opening ends, the card moves to a fixed column on the left with its current size and style; it moves back as the Case closes.
- [ ] The card's position does not depend on the scene: the open pose is tuned so the lid sits behind it.
- [ ] The card has a real button. Its label is "Pick up" in the Cascade, "Open" when the Case is held and closed, and "Put back" when it is open.
- [ ] The button does what its label says, and keeps focus as its label changes.
- [ ] Esc puts the Case back from either state.
- [ ] The button is not rendered in the flat list (reduced motion, or no 3D).
- [ ] Presses on the card are still the card's own: its text can be selected and they do not put the Case back.
- [ ] Playwright covers the whole path with the keyboard only.
- [ ] `pnpm check` passes.

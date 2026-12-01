# 06: The Held Case on mobile

**What to build:** Below 768px, the held and open poses fit a portrait screen: the open Case fits the width in the upper part, and the Details card stays at the bottom in its compact form.

See the spec: `.scratch/held-case/spec.md`.

**Blocked by:** 05 (The Details card moves left, with a button and the keyboard).

**Status:** ready-for-agent

- [ ] Below 768px the Held Case, closed, is whole on screen above the Details card.
- [ ] The open Case fits the width: lid and tray are both whole on screen, above the card.
- [ ] The Details card does not move over the lid; it stays at the bottom in its compact form, with the button.
- [ ] A tap picks up, opens and closes; a tap outside puts back; a sideways drag turns; a vertical swipe scrolls and puts back.
- [ ] Screenshots at 375 x 812 of held and open are attached here.
- [ ] Playwright runs the pick up, open and put back tests at the mobile size.
- [ ] `pnpm check` passes.

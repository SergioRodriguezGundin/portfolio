# 06: The Held Case on mobile

**What to build:** Below 768px, the held and open poses fit a portrait screen: the open Case fits the width in the upper part, and the Details card stays at the bottom in its compact form.

See the spec: `.scratch/held-case/spec.md`.

**Blocked by:** 05 (The Details card moves left, with a button and the keyboard).

**Status:** ready-for-human

- [x] Below 768px the Held Case, closed, is whole on screen above the Details card.
- [x] The open Case fits the width: lid and tray are both whole on screen, above the card.
- [x] The Details card does not move over the lid; it stays at the bottom in its compact form, with the button.
- [x] A tap picks up, opens and closes; a tap outside puts back; a sideways drag turns; a vertical swipe scrolls and puts back.
- [x] Screenshots at 375 x 812 of held and open are attached here.
- [x] Playwright runs the pick up, open and put back tests at the mobile size.
- [x] `pnpm check` passes.

## Comments

**2026-12-02, agent.** Built on `held-case`.

How it works:

- Most of it was already there from tickets 02 to 05: the mobile poses, the Details card that stays at the bottom, and the tests, which run at 375 x 812 too. What was wrong: the Held Case, closed, reached 15px behind the Details card (its bottom at 329px, the card's top at 314px).
- The mobile held pose is now smaller and higher: size 0.76 (was 0.83), 0.91 above the centre (was 0.85). At 375 x 812 the closed Case is drawn from 40px to 303px, and the open one from 77px to 255px, 27px to 343px across.
- Paper is left above the Case on purpose: 40px, and 46px at each side. A tap there puts the Case back. A first try, larger and higher, left 23px and a tap at the top opened the Case instead.
- The canvas has a new attribute, `data-case-box`: the left, top, right and bottom of the box around the Case that is out of the Cascade, lid and tray, in CSS pixels. The tests read it, as they read `data-turn`. It is not there while every Case is in the Cascade.
- Nothing changed in the CSS or in `journey.ts`.

Screenshots at 375 x 812, drawn in software by Playwright:

- Held: `.scratch/held-case/screenshots/04-mobile-held.png`
- Open: `.scratch/held-case/screenshots/05-mobile-open.png`

New tests, mobile only: the closed Case and the open Case are whole on screen above the Details card; with a finger, a tap picks up, opens and closes, a tap outside puts back, a sideways drag turns, and a vertical swipe scrolls the page and puts the Case back.

For Sergio to judge:

- **On a shorter screen the Case is partly behind the Details card.** The card's height is its text's, so the shorter the screen, the higher its top. At 390 x 664, about what Safari leaves an iPhone 14 with its bars showing, the card's top is at 190px; the closed Case reaches 248px and the open one 226px. The pose cannot fix this alone: the card takes 72% of that screen. It is the same in the Cascade today. Making the card shorter while a Case is out of the Cascade, for example by cutting the description to a few lines, would fix it, and is a design choice.
- The "let's connect" button covers the bottom right corner of the Details card, as it did before.

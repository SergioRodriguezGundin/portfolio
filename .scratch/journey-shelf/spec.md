# Journey shows its Cases on a Shelf under a Marquee

Status: ready-for-agent

## Problem Statement

Journey shows its six **Cases** in the Cascade: a row receding into depth, moved one Case per scroll step, with the Details card always on screen beside it. Sergio wants Journey redesigned after the bookshelf in `cdn.recent.design/items/0czighg/0/1918x1080.mp4`, from second 7 on: every Case standing spine-on in a row, the one under the pointer turning to face the visitor, and above the row each project's period and, under it, its name in large type.

From the video come the arrangement and the movement: the row of spines, the turn of the one under the pointer, its neighbours moving aside, and the strip of names that slides to centre the lit one. Not from the video: the background taking the book's colour, the row running off both sides of the screen, and its split-screen detail view.

## Solution

The Cascade is replaced by the **Shelf** and the **Marquee**. The pointer, not the scroll, decides the **Active Case**. Picking a Case up, turning it and opening it work as today; the **Details card** is on screen only while a Case is held.

### The Shelf

- The six Cases stand in one row, spine-on, most recent project on the left (Fanship) and oldest on the right (Dreamfit).
- The row is centred on the stage and fits inside it at every width. It does not scroll sideways and no Case is repeated.
- Exactly one Case is the Active Case at all times. It is turned to face the visitor, showing its Cover, and its neighbours move aside to make room for it. Only that gap moves: the row as a whole stays where it is.
- When Journey arrives the Active Case is Fanship's.
- When the Active Case changes, the old one turns back spine-on while the new one turns to face, and the neighbours close and open the gap, as in the video.
- The background does not change with the Active Case. The Planet stays behind Journey and third-party brand colours stay on the Cases (ADR 0001).

### The Marquee

- A strip above the Shelf with one item per project, in the Shelf's order. Each item is the project's `period` in the `label` style and, under it, the project's `title` in large type.
- The Active Case's item is lit; the other five are dimmed, period and name together.
- The strip slides so that the Active Case's item is centred. It overflows the stage and is cut by its edges.
- It has a beginning and an end and does not loop: with Fanship active there is nothing to its left, and with Dreamfit active nothing to its right.
- The name is the project's, the same one its Spine carries. The employer stays in the Details card.

### Choosing the Active Case

- Pointer: the Case under the pointer becomes the Active Case. When the pointer leaves the Shelf, the last one stays.
- Marquee: hovering, clicking or focusing an item makes its Case the Active Case.
- Keyboard: the left and right arrow keys move the Active Case one Case along the Shelf, and do nothing at either end. The up and down arrow keys are left to the browser, so they scroll the page.
- Touch: a tap on a spine-on Case makes it the Active Case. A sideways drag over the Shelf makes the Case under the finger the Active Case as it passes. A vertical drag scrolls the page.
- The scroll no longer chooses anything. Journey is one screen tall between its two Passages, with no scroll steps.

### The Held Case

- A click or a tap on the Active Case picks it up. With a pointer, a Case is already the Active Case by the time it is clicked, so one click on any Case picks it up.
- Picking up, turning, opening, closing, putting back and the Veil are as today. Esc, a click outside the Held Case, a left or right arrow key or scrolling the page puts it back.
- While a Case is held, the Active Case does not change: the pointer over other Cases or over the Marquee does nothing.
- From 768px up, the Held Case, closed or open, stands in the left part of the stage, about 60% of its width, and the Details card is on the right. The card stays on the right while the Case lies open. The open Case is smaller than today so that its whole spread, lid and tray with the Disc, fits in that left part.
- Below 768px the Details card is at the bottom of the screen in its compact form, as today, with the Held Case centred above it, closed or open.

### The Details card and the button

- The Details card is not on screen while every Case is on the Shelf. It appears when a Case is picked up and goes when it is put back, together with the Veil.
- Its content is as today: the counter (`journey · 01 / 06`), name, employer, role, period, description, stack and milestones.
- The button that takes the Case through its states (Pick up, Open, Put back) leaves the Details card. It is centred under the Shelf and visible in every state, so no state needs a pointer.

### Arriving at Journey

- The first time Journey arrives after its Passage, the Marquee's items (period, then name) and the button wipe in with the design system's wipe. The Shelf does not wipe.
- The Details card no longer wipes in on arrival.
- In the Passage from Journey to About, Journey leaves by layers: the Marquee and the button first, then the Shelf.
- An anchor to `/#journey` lands with Fanship's Case active.

### Without 3D or with reduced motion

Nothing changes. Those visitors get the flat list of today, each project's Cover beside its text. The Shelf and the Marquee are the upgrade for browsers that can draw 3D when motion is welcome.

## Decisions

- "Cascade" becomes "Shelf" in code, tests and comments, as in `GLOSSARY.md`: `cascade-scene.ts`, `cascade-settings.ts`, `cascade-settings-panel.ts`, the `data-cascade` attribute and `cascade.spec.ts`.
- The Marquee is real HTML over the stage, not text drawn in the scene. Its items are the page's own text for name and period.
- The development settings panel (`?settings`) stays and drives the Shelf's values (spacing, gap, turn time, sizes, the Held Case's place), with separate desktop and mobile values as today.
- `tests/e2e/cascade.spec.ts` and the parts of `journey.spec.ts` and `passage.spec.ts` that rely on scroll steps are rewritten for the Shelf. `held-case.spec.ts` changes only where it reaches the Held Case by scrolling or expects the card on the left.
- Tests assert behaviour, not values:
  - on arrival Fanship's Case is the Active Case and its Marquee item is the lit one;
  - hovering a Case, hovering a Marquee item, a left or right arrow key and a tap each change the Active Case;
  - the up and down arrow keys scroll the page out of Journey;
  - the Details card is not visible on the Shelf and is visible with a Held Case, on the right, also when the Case is open;
  - with a Held Case, hovering another Case does not change the Active Case;
  - the button is visible and works in every state;
  - Journey is one screen tall between its Passages;
  - with reduced motion the list is as today.
- No ADR: nothing here is hard to reverse, and ADR 0001 holds unchanged.
- `.scratch/journey-cascade/` is left as history and not edited.
- Branch `journey-shelf` from `v2.0`; each ticket's PR goes into `v2.0`.

## Out of Scope

- The background taking the Active Case's colour.
- A Shelf that runs off the screen, scrolls sideways or repeats Cases.
- The video's split-screen detail view with a full-bleed picture behind the book.
- Changes to the Case model, its glass, its Cover, Back cover, Spines or Disc.
- Changes to the flat list.
- The Planet, the Passage's own values and the Connect bubble.

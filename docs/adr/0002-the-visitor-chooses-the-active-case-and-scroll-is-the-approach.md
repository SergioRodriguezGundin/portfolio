# The visitor chooses the Active Case, and scroll is the Approach

Journey was built on one rule: the page's scroll position alone decides the Active Case, one scroll step per Case, and every other way of moving (keys, drag, click) works by scrolling the page. We give that rule up. The Active Case is now state the section keeps: the visitor chooses it in the Index, by a click on a Case, by a sideways drag or with the left and right arrow keys. The scroll inside Journey is spent on the Approach instead, which brings the Active Case out of the Cascade to become the Held Case beside its Details card.

We did it because the section is redesigned after a reference in which a list chooses the item and scrolling leads into its detail. With the Index naming all six projects, a visitor reaches any Case in one click, and no longer has to scroll past five Cases to leave the section.

## Considered Options

- **Keep scroll as the source of the Active Case and add the Index on top.** Nothing to undo, but there would be no scroll left for the Approach, and the detail would stay a card beside the Cascade.
- **Scroll through the Cases first and through the Approach after the last one.** Only the oldest project could be approached.

## Consequences

- Journey is two screens long whatever the number of Cases, not one screen plus a step per Case.
- The Active Case is no longer recoverable from the scroll position. A link to `#journey` lands on the most recent project.
- Picking a Case up and putting it back stop being gestures of their own: the Approach is the only way to hold a Case, and scrolling back the only way to return it. The Veil goes, since the Cascade is off screen while a Case is held.
- The Index stays on screen through the Approach, so the Active Case can change while a Case is held. That needs a relief the old design did not have: the Held Case leaves by the left and the new one arrives held from the right.
- The Details card no longer shares the screen with the Cascade. On a narrow screen that removes the folded strip and its button.
- The scroll is still never locked: scrolling with the Case open closes it and goes on.

# 04: The Approach

**What to build:** Journey becomes two screens long. On the first, the Cascade. Scrolling on, the Active Case alone travels out of the Cascade, down and towards the visitor, and becomes the Held Case, while the other Cases leave with the page. The travel follows the scroll position exactly: there is no snapping, stopping halfway leaves the Case halfway, and scrolling back undoes it. A click on the Active Case in the Cascade scrolls smoothly through the Approach.

The Details card is on screen only on the second screen, and wipes in as the Case arrives. There the Held Case is turned with a drag and opened and closed with a click, as today, and the card's button says only "Open" and "Close". Esc and a click outside the open Case close it; neither returns it to the Cascade. The scroll is never locked: scrolling with the Case open closes it and goes on.

Picking a Case up and putting it back no longer exist as gestures, and the Veil is removed. On a narrow screen the folded strip and its button are removed: on the second screen the Held Case takes the upper half and the Details card the lower half, with the name, employer, role, period, description, key ideas and the button; stack and milestones stay for assistive technology only. The Connect ring still steps aside while Journey is on screen.

The values of the travel are scene settings, per screen size, tunable in the settings panel. See ADR-0002.

**Blocked by:** 02

**Status:** ready-for-agent

- [x] Journey is two screens tall on both screen sizes
- [x] On the first screen the Details card is not shown
- [x] Scrolled to the second screen, the Details card of the Active Case's project is shown
- [x] Scrolling back to the first screen hides it again, and the Active Case is the same
- [x] A click on the Active Case scrolls the page to the second screen
- [x] The card's button reads "Open", and "Close" once the Case is open
- [x] Esc closes an open Case and leaves the page where it is
- [x] Scrolling with the Case open closes it and the page scrolls on
- [x] The left and right arrow keys do not change the Active Case on the second screen (ticket 07 gives them the relief)
- [x] On a narrow screen there is no folded strip, and the card shows no stack or milestones but keeps them in the accessibility tree
- [x] All six projects' text stays in the accessibility tree on both screens
- [x] The page scrolls on to the next section after the second screen
- [x] The flat list is unchanged

## Comments

- The scene setting of the Approach is `approach: { from, to }`: the stretch of the scroll over which the Active Case goes from its place in the Cascade to the held pose. `to` is 0.9 on both screen sizes, so a scroll that stops a little short of the second screen still leaves the Case held, with its Details card. Where the Case ends is the `held` group, as before. `pickUpTime` is gone: no clock moves the Case out of the Cascade any more.
- The left and right arrow keys and the sideways drag choose the Active Case only while more than half of the first screen is on screen. From there on they do nothing until ticket 07 gives them the relief.
- Until ticket 07, an Index entry pressed with a Case held swaps the Held Case at once, closed, with no relief to be seen.
- On a narrow screen a project with more to say than fits the lower half (Fanship) is read by scrolling the card; the button stays in sight at its foot.
- By eye, still to tune in the settings panel: the held pose on a wide screen overlaps the Index at narrower widths (ticket 07 fits the Case between the Index and the card).

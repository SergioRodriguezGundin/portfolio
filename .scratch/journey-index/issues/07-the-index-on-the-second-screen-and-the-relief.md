# 07: The Index on the second screen, and the relief

**What to build:** on a wide screen the Index keeps its place and size through the whole of Journey, the Approach and the second screen included, so the second screen has three columns: Index, Held Case, Details card. Its hover works there as on the first screen.

Choosing another entry of the Index while a Case is held, or pressing the left or right arrow key, relieves the Held Case: it leaves by the left, the new one arrives from the right already held, and the Details card changes to the new project. An open Case closes first. Scrolling back afterwards finds the Cascade at that same Case. A drag still turns the Held Case and does not relieve it.

The open Case fits the room between the Index and the Details card. If it proves too small there, the Index may dim while a Case is open: decide that by eye in the settings panel and record the outcome in this ticket's comments.

**Blocked by:** 03, 04

**Status:** ready-for-agent

- [x] The Index is in the same place on the first screen, halfway through the Approach and on the second screen
- [x] On the second screen, a click on another entry changes the Details card to that project and the page does not scroll
- [x] The left and right arrow keys do the same, and do nothing at the first and last project
- [x] After a relief, scrolling back to the first screen shows the new project as the Active Case
- [x] A relief with the Case open leaves the new Case closed, and the button reads "Open"
- [x] A drag on the Held Case does not change the Active Case
- [ ] By eye: the relieved Case leaves by the left and the new one arrives from the right
- [ ] By eye: the open Case overlaps neither the Index nor the Details card

## Comments

- The relief is the scene's: asked to show another Case while one is held, it closes the Held Case if it is not shut, as fast as one that sets off back to the Cascade, then slides it a whole stage to the left, turned as it was left, while the new one comes in from a whole stage to the right, closed and facing the front. Its time is a scene setting, `held.reliefTime`, 0.8 s on both screen sizes, in the settings panel.
- The Details card, the Index and the counter change to the new project at once, before an open Case has finished closing.
- A second relief asked during the first starts from where the arriving Case had got to.
- The arrow keys relieve on both screen sizes. Between the first screen and the point where the Case is held they do nothing, as before.
- The scene is told how much of the stage to keep clear on each side: the Index on the left, the Details card on the right. The Held Case stands in the middle of what is left, closed or open, so `held.x` on a wide screen is now measured from there and is 0 (it was -0.2 from the centre of the stage). Closed, it takes at most nine tenths of that width, so on a window narrower than about 1300 px it is a little smaller than `heldSize`.
- By eye, left for Sergio in the settings panel: the two checks above. At 1280 px wide the open Case is about 420 px across, lid and tray, between the Index and the card, and its Disc stickers can still be read. Whether the Index should dim while a Case is open is not decided, and nothing dims it.

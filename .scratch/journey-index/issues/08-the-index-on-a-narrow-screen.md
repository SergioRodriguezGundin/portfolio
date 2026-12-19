# 08: The Index on a narrow screen

**What to build:** on a narrow screen the Index is a row across the top of Journey, with the six project titles side by side, the Active Case's filled and the others in outline. The row slides sideways and moves by itself to keep the active entry in view. A tap on an entry makes its Case the Active Case. There is no hover: the Active Case's period and Role line are shown centred under the Backdrop name, always.

The row stays at the top through the Approach and on the second screen, where a tap on another entry relieves the Held Case as on a wide screen. A sideways swipe on the Cascade still changes the Active Case, and a vertical one still scrolls the page.

**Blocked by:** 03, 04, 06

**Status:** ready-for-agent

- [x] On a narrow screen the Index is a single row at the top with the six titles
- [x] The Active Case's entry is marked as current and is inside the screen, also when it is the last project
- [x] A tap on an entry makes its Case the Active Case
- [x] The Active Case's period and Role line are shown under the Backdrop name, and change with the Active Case
- [x] The row is at the top on the first screen and on the second
- [x] On the second screen, a tap on another entry changes the Details card to that project
- [x] The row does not overlap the Held Case or the Details card
- [x] Crossing the mobile width with the page open switches between the row and the column

## Comments

- The row has the counter over it, as the column has. Its titles are the column's, at the same size; the entries do not unfold, and their period and Role line are not there for assistive technology either, which reads the ones under the Backdrop name.
- The row slides to bring the Active Case's entry to its middle, or as near as its ends allow, each time the Active Case changes, however it was chosen. A sideways swipe on the row slides it; a vertical one still scrolls the page.
- The period and Role line hang from the foot of the Backdrop name, behind the scene as the name is, and go up with it through the Approach. On the second screen they are out of view: the Details card says the period there.
- The Held Case stood 40 px from the top of a narrow screen, under the row. `held.y` of the mobile set is now 0.64 (it was 0.91), which puts it halfway between the row and the Details card, closed or open.
- By eye, left for Sergio: where the Ribbon passes behind the period and Role line they are hard to read, and a long Role line takes two lines. Their place and size, and whether they need paper behind them, are starting values.

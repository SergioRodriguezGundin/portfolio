# Journey with an Index and the Approach

Status: ready-for-agent

## Problem Statement

Journey spends its scroll on stepping through the Cascade: a visitor must scroll past every Case to see the last one or to leave the section, cannot see at a glance which projects there are, and reads about each one in a card that shares the screen with the Cascade. Sergio wants the section reworked after a reference site (three screen recordings, desktop and mobile, and an annotated image): a list that names everything and chooses the item, the chosen item floating over its own name, and a scroll that leads from the row of items into the detail of the chosen one.

## Solution

Journey becomes two screens long.

**First screen.** The **Index** names the six projects, one entry per Case. The **Cascade** is mirrored: it recedes towards the right, each Case overlapping the one behind it, and a passed Case leaves by the left. Behind the **Active Case**, at its foot, stands the **Backdrop name**, its project's name in ultramarine, each letter fading from its top to nothing at its foot. Only the Active Case floats. The visitor chooses the Active Case; scrolling does not.

**The Approach.** Scrolling on, the Active Case alone travels out of the Cascade, down and towards the visitor, and becomes the **Held Case**. The Backdrop name and the other Cases leave with the page. The Index stays.

**Second screen.** The Held Case stands beside its **Details card**, where it can be turned and opened as today. Choosing another entry of the Index relieves the Held Case with that project's Case.

A visitor who prefers reduced motion, or whose browser cannot draw 3D, keeps today's flat list.

## Decisions

Numbers refer to the questions of the grilling session that settled them.

### Index

- One entry per Case, six in all, labelled with the project's title, most recent first. Not one per employer: Dixper has two Cases. (Q1)
- The Active Case's entry is filled; the others are in outline. (Q3)
- A click on an entry makes its Case the Active Case. Hover changes nothing in the Cascade. (Q3)
- An unfolded entry shows two lines: the project's period, bold, and its **Role line** under it. The Active Case's entry is always unfolded; any other unfolds while the pointer is over it. (Q3, Q9)
- The counter ("journey · 01 / 06") moves from the Details card to the head of the Index. (Q12)
- The Index keeps its place and size through the whole section, the Approach and the second screen included. (Q11, Q18)

### Role line

- A new field on each project: ten words at most, validated in the content schema like the Tagline. (Q9)
- Drafts for Sergio to correct:
  - Fanship: "Lead Software Engineer at Dixper, on its e-sports fan platform."
  - Celonis: "Software Engineer on the process mining platform."
  - Dixper: "Software Engineer and Squad Lead on live streaming interactions."
  - La Liga Fantasy: "Frontend Developer at Secture, on the fantasy football app."
  - Bankinter: "Frontend Developer at Sopra Steria, on the bank's web products."
  - Dreamfit: "Frontend Developer at Webtools, on a survey and insights tool."
- The flat list shows it too, as text. (Q15)

### Choosing the Active Case

- By a click on an Index entry, a click on a Case further back, a sideways drag on the Cascade, or the left and right arrow keys. No previous and next buttons. (Q2)
- The Active Case is state the section keeps, not the scroll position. See ADR-0002. (Q2)
- The section's height no longer depends on the number of Cases. (Q2)

### Cascade

- A full mirror of today's: Cases behind stand to the right, passed Cases leave by the left, and each Case's yaw is mirrored too. Final values are tuned by eye in the settings panel. How the black plastic down a Case's left reads in the mirrored pose is not known until then. (Q8)
- Only the Active Case floats, continuously. The others are still. The tilt with the pointer stays for the whole Cascade. (Q4)
- Neighbours are not blurred: they are seen sharp, overlapping. (Q21)

### Backdrop name

- The Active Case's project title, in the design system's display type, in ultramarine, the same size for every project. Every letter is strongest at its top, never at full strength, and fades to nothing at its foot. (Q7, revised by issue 09)
- It stands behind the Active Case and in front of the Grid, centred on the Stage at the Case's foot: the Case covers the upper part of its letters and the rest shows below it. (Q7, issue 09)
- It changes with the Active Case: the old name goes at once and the new one wipes in letter by letter, from its first to its last. (Issue 09)
- It stays on the first screen and leaves by the top during the Approach. (Q7)
- There is no glow behind the Active Case. The Grid, the Ribbon and the Pointer halo are its background. (Q6)

### The Approach

- It follows the scroll position exactly: no snapping, and stopping halfway leaves the Case halfway. Scrolling back undoes it. (Q10)
- Only the Active Case travels. The Backdrop name and the rest of the Cascade go up with the page. (Q10)
- A click on the Active Case in the Cascade scrolls smoothly through the Approach. "Pick up" and "Put back" no longer exist as gestures. (Q5)
- The Veil is removed. (Q5)

### Held Case and Details card

- The Approach ends with the Case held: a drag turns it, a click opens and closes it, and the Disc is seen as today. (Q5)
- The Details card is the same paper card with the hard shadow and the same content. It is on screen only on the second screen and wipes in as the Case arrives. (Q12)
- Its button says only "Open" and "Close". (Q12)
- Esc and a click outside the open Case close it; they do not return it to the Cascade. (Q13)
- The scroll is never locked: scrolling with the Case open closes it, then the scroll goes on. (Q13)
- **Relief.** Choosing another Index entry, or pressing the left or right arrow, while a Case is held: the Held Case leaves by the left, the new one arrives from the right already held, and the Details card changes project. Scrolling back afterwards finds the Cascade at that same Case. (Q11, Q17)
- On a wide screen the second screen has three columns: Index, Held Case, Details card. The open Case fits the room between the Index and the card, so it is smaller than today. If it proves too small, the Index may dim while a Case is open; that is decided in the settings panel. (Q18)

### Narrow screen

- First screen: the Index is a row across the top that slides sideways and keeps the active entry in view. The Active Case's period and Role line are centred under the Backdrop name, always shown. A sideways swipe on the Cascade changes the Active Case. (Q19)
- Second screen: the Index row stays at the top, the Held Case takes the upper half and the Details card the lower half, with name, employer, role, period, description, key ideas and the button. Stack and milestones stay for assistive technology only. (Q20)
- The folded strip and its button are removed. (Q14, Q20)
- The Connect ring still steps aside while Journey is on screen. (Q20)

### Fallback

- With reduced motion or without 3D: today's flat list, with no Index and no Backdrop name, plus each project's Role line as text. (Q15)

### Not taken from the reference

The search field, the "Shop" button and its arrows, the magnifier of the mobile recording, the blur of the neighbours, the coloured ball beside the item and the glow. (Q6, Q21) The gradient on the name was dropped too, and taken back in issue 09.

## Testing Decisions

Same seam as the Cascade's spec: the home page in a browser through the Playwright suite, on the desktop and mobile projects, asserting on what a visitor can perceive (which entry is active, what text is shown, where the page has scrolled), never on the scene's objects.

Existing tests that assert "scrolling one step makes the next project active" describe behaviour this spec removes and are rewritten, not kept passing.

## Out of Scope

- Final scene values for the mirrored Cascade, the Approach and the relief: tuned by eye.
- Any change to the Case, its prints, the Disc or the Disc stickers.
- The Passage from Intro into Journey, other than landing on the first screen.

## Further Notes

- Vocabulary is in `GLOSSARY.md`: Index, Role line, Backdrop name and Approach are new; Journey, Active Case, Held Case, Details card and Cascade changed; Veil is gone.
- The reversal of the Cascade spec's navigation model is recorded in `docs/adr/0002-the-visitor-chooses-the-active-case-and-scroll-is-the-approach.md`.
- Supersedes the navigation model and layout of `.scratch/journey-cascade/spec.md` and the pick-up gestures of `.scratch/held-case/`.
- Broken into eight tickets under `issues/`; a ninth revises the Backdrop name.

# The Connect ring turns at the corner of the screen and the Connect bubble fills it

Status: ready-for-agent

## Problem Statement

The **Connect bubble** is a circle, "Let's connect", that opens into two links, LinkedIn and Email. Sergio wants the way to reach him to be one gesture instead: a ring of text that invites the visitor in, and an answer that comes to meet the pointer.

The reference for the gesture is a recording of a showreel's play control (`Screen Recording 2026-12-11 165200.mp4`): a ring of text turns around an empty circle, a disc trails the pointer, and when the pointer reaches the ring the disc sits in it and fills it. From it come the turning ring, the trailing disc and the way it aligns. The words, the colours, the size and what a click does are this project's own.

## Solution

The old Connect bubble is removed. In its place is the **Connect ring**, with the **Connect bubble** as the disc that fills it. Together they are one link to Sergio's LinkedIn.

### The Connect ring

- A ring 136px across, fixed at the bottom right of the screen, `space-6` from both edges, over every section.
- It is a solid tennis-ball band, 22px wide, with the hard shadow (5px down and right, night). The circle inside it, 88px across, is empty: the page shows through.
- On the band, in night, runs "feel free to contact me" twice, in Karla 700 at 12px, lowercase. Between one repetition and the next is a smiling face drawn in night squares on a 5×5 grid, 10px across. There is no emoji.
- The text and the faces turn clockwise without stopping, one turn in 16 seconds, at a steady pace. They do not stop, slow or speed up for the pointer or the bubble. The band and its shadow do not turn.
- Below 640px wide it is drawn at 0.8 of its size, `space-4` from both edges.

### The Connect bubble

- A night disc, 88px across, with "Let's go!" in tennis-ball, in the display typeface at 16px. Aligned, it fills the ring's hole exactly.
- It appears when the pointer comes within 180px of the ring's outer edge. From there it is under the pointer, growing from 0.4 of its size to its full size and from clear to solid as the pointer nears the ring.
- It trails the pointer: it closes about two thirds of the distance to it every 110ms, at any frame rate.
- When the pointer crosses the ring's outer edge inwards, the bubble goes to the ring's centre and stays there, still, wherever the pointer moves inside the ring. This is the bubble **aligned**.
- When the pointer crosses the outer edge outwards, the bubble follows it again and fades away as it leaves the 180px.
- Away from the ring the bubble is never clickable and never takes a click from what is under it.

### The link

- The whole circle of the ring, band and hole, is one link to his LinkedIn profile. It opens in a new tab.
- Only a click opens it. The pointer coming in shows the bubble and nothing more.
- LinkedIn is the only way to reach him here. The Email link is gone.
- Its accessible name is "Contact me on LinkedIn". The turning text and "Let's go!" are hidden from assistive technology.
- With keyboard focus the bubble is aligned, as with the pointer inside, and the link shows the 2px ultramarine outline.

### Without a pointer, with reduced motion, without JavaScript

- On a screen without a pointer the bubble is always aligned, and a tap opens LinkedIn.
- With reduced motion the text does not turn, and the bubble does not trail: it is aligned while the pointer or the focus is in the ring, and not drawn otherwise.
- Without JavaScript the ring is there, turning, and is the link. There is no bubble.

### With the rest of the page

- It is behind the **Loading screen** and out of reach of the keyboard until that leaves, as the old bubble was. Then it comes in with the design system's wipe, left to right.
- Below 768px wide, the width at which the Details card moves to the foot of the screen, the ring steps aside while Journey is on screen and comes back in Intro and in About. On wider screens it stays over every section.
- It works half-way through a Passage.

## Decisions taken with Sergio

- "Feel free to contact me" stays as he wrote it, though the design system's voice had "Feel free to reach out." as a line not to write. That example has been taken out of the design system; "Let's go!" carries the tone.
- The 🙂 he asked for is the face drawn in squares, by the design system's rule of no emoji in UI.
- A click opens LinkedIn, not the pointer coming in: a tab opened by hovering is blocked as a pop-up and startles the visitor.
- The bubble lives only near the ring and does not follow the pointer across the page, where it would compete with the Pointer halo and with dragging the Cascade.
- Three variants were prototyped on the page (`prototype/connect-ring`: `ConnectRingPrototype.astro`, `prototype-connect-ring.ts`, `?variant=A|B|C`). A, bare label text at 136px, and B, bare display text at 216px, lost their text where the ring crosses the Role word. C, the text on its own band, reads over anything. Sergio chose **C at A's size**, which is what this spec describes.

## Implementation notes

- The prototype is throwaway: take its measurements and its behaviour from this spec, and write the component again.
- The ring is an SVG: the band a stroked circle, the text on a circular path of radius 51 in a 136 box, each repetition spread over 160° of it, the faces placed at the two gaps.
- Tailwind has a `ring` utility that draws a 3px blue box shadow. No class of this component is named `ring`.
- The old bubble's names go with it: `ConnectBubble.astro`, `connect-bubble.ts`, and `data-connect-bubble`, which `loading-screen.ts` reads to put it out of reach.
- `GLOSSARY.md` already defines **Connect ring** and **Connect bubble** as built here.

## Testing

Playwright, replacing the three Connect bubble tests in `intro.spec.ts` and the one in `passage.spec.ts`:

1. The link is named "Contact me on LinkedIn", goes to his LinkedIn profile and opens in a new tab. There is no Email link.
2. With the pointer away the bubble is not seen. With the pointer inside the ring the bubble is seen and is centred on the ring. With the pointer back out and away it is not seen.
3. With keyboard focus on the link the bubble is seen, centred on the ring.
4. On a wide screen the ring is on screen in Intro, in Journey and in About.
5. Below 768px wide the ring is on screen in Intro and in About and not in Journey.
6. On a screen without a pointer the bubble is seen, centred on the ring, with nothing done.
7. With reduced motion the text is in the same place at two moments, and the bubble is seen with the pointer inside the ring.
8. Half-way through the Passage a click on the ring is a click on the link.
9. While the Loading screen is up the link cannot be reached with the keyboard.

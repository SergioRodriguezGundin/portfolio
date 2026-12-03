# The Ribbon waves through the Grid behind every section

Status: ready-for-agent

## Problem Statement

The **Planet** was always provisional. Sergio wants the page's background to move: a ribbon of squares that waves across the screen on the diagonal, behind everything.

The reference for the motion is the hero of `onda-template.modulify.website` (recording: `Screen Recording 2026-12-03 180301.mp4`). From it come the fixed grid of squares, the ribbon read only through the squares' size and colour, its soft edges, and the way it narrows, widens and splits. The colours, the shape it stays inside and the pace are this project's own.

## Solution

The Planet is removed. In its place is the **Grid**, with the **Ribbon** waving through it and the **Pointer halo** following the pointer.

### The Grid

- A fixed grid of squares at the design system's 8px pitch, covering the whole screen, behind every section. It takes the Planet's place and behaviour: fixed to the screen, the rearmost layer, the same place and size at every scroll position.
- The squares never move. Each one only changes size and colour.
- At rest, away from the Ribbon and the pointer, a square is 2px and paper-tint.
- No square is ever larger than 6px, so 2px of paper always shows between neighbours.
- Only palette colours are drawn, at full strength or less. No colour in between two of them is ever shown: one gives way to the next as a square of the next colour growing inside it.
- Nothing is kept clear of it: the Name heading's clear box is gone. Every element of the page is drawn over the Grid.

### The Ribbon

- It runs on the diagonal from the bottom-left corner of the screen to the top-right.
- It never leaves the **Ribbon silhouette**: wide at the bottom-left, a narrow neck at the centre of the screen, wide at the top-right (see `silhouette.png`). The silhouette stretches to each screen's proportions; mobile uses the same one.
- Inside the silhouette it waves, narrows and widens. Most of the time it is one band. Now and then a gap opens in its core, or a thin second arm leaves it and joins it again.
- Across its width the colour runs from night at the edges, through ultramarine, to tennis-ball at the core. At the edges the squares shrink and fade away to nothing.
- It is widest towards the two corners it runs between.
- It is slow: one full wave takes 12 to 16 seconds, and it has no loop the visitor can recognise.
- It stops while the tab is hidden.

### The Pointer halo

- Squares within about 120px of the pointer grow with nearness, up to about 4px right under it.
- Its colour runs from ultramarine at its rim to tennis-ball at its centre. No night.
- It follows the pointer with a slight lag and dies away in about half a second when the pointer leaves.
- Over the Ribbon it adds to it: the Ribbon swells and brightens there.
- It follows the pointer on every section, hidden wherever something is drawn over the Grid.
- Screens without a pointer have none, not even on touch.

### With reduced motion or without JavaScript

With reduced motion the Grid is inside Intro and scrolls away with it, as the Planet did. It shows the Ribbon as one still frame, with no Pointer halo. Without JavaScript there is no Grid.

## Accepted as they are

- The Role word is night and crosses the Ribbon. It is judged on screen before anything is done about it.
- The Cases show the Grid through their glass.

## Implementation notes

- Canvas 2D, at about 30 frames a second. If Journey drops below that with the Cascade running, move the Grid to WebGL.
- The silhouette is a centre line and a width profile traced from `silhouette.png`, not the image as a mask.
- Where the tracing is narrower than 136px across the Ribbon's own direction (its neck, and most of it on a narrow screen), the silhouette is widened about its centre line to that. Agreed with Sergio after seeing the neck draw the Ribbon as a thread.
- The Planet's names go with it: `Planet.astro`, `planet.ts`, `data-dots`, `data-planet`, `data-dots-clear`, `planet.spec.ts`.

## Testing

Playwright, replacing `planet.spec.ts` and the Planet's two tests in `intro.spec.ts`:

1. The Grid is in the same place and at the same size at the top of the page, in the middle of Journey and at its end.
2. The drawing changes between two moments.
3. Moving the pointer changes the squares under it.
4. With reduced motion nothing changes between two moments, the pointer changes nothing, and the Grid scrolls away with Intro.
5. With no pointer near, no square larger than the resting one lies outside the Ribbon silhouette.

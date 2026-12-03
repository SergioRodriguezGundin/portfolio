# Sections pass in depth as the page scrolls

Status: ready-for-agent

## Problem Statement

The three **Sections** sit one under another and scroll past vertically. Sergio wants the scroll to read as depth: the visitor goes through a section to reach the next, instead of sliding it up off the screen. He also wants the elements of a section to come in with a staggered entrance.

The reference for the elements' entrance is `cdn.dribbble.com/userupload/46427696/file/cffee89fe064aafdc89a239e3484a6cd.mp4`. It scrolls vertically and has no depth, so the depth is this project's own design. From the video comes only the structure: a section's elements enter one after another, and the section has emptied before the next one is in place.

## Solution

Between two sections there is a **Passage**: a stretch of scroll in which the section being left grows towards the visitor and fades away, while the next one arrives from the back. The **Planet** stays still behind every section for the whole page.

### The Passage

- There are two: Intro to Journey, and Journey to About.
- It is tied to the scroll position. It moves forwards and backwards with the scroll and can be stopped half-way. The scroll is native and never locked, snapped or smoothed.
- Each Passage is 100svh of scroll, so the page is two screens longer than today.
- Both sections are on screen during a Passage: the next one is seen at the back, small and faint, through the one being left.
- The section being left loses presence by scale and opacity. No blur. Opacity is used only in Passages; everywhere else the design system's wipe still holds. The Portrait and the dots show a coarser pixel as they grow, which is accepted.
- The section being left goes by layers, nearest first and fastest:
  - Intro: the Name heading and the Role sticker, then the Portrait, then the Role word.
  - Journey: the Details card, then the Cascade.
- The next section arrives as one sheet, not by layers.
- Scrolling back up plays the same Passage in reverse.

### Inside Journey

Nothing changes. Between its two Passages, the scroll moves the Cascade one Case per step as today, and `journey.ts` keeps deciding the Active Case from the scroll position. The Cascade arrives with Journey's sheet: the scene is not asked to do anything for the Passage.

### The entrance of a section's elements

- When a section has fully arrived for the first time, its text elements wipe in with the design system's wipe (`sp-wipe-in`: left to right, 900ms, 55ms stagger). The wipe runs on its own clock, not on the scroll.
- In Journey these are the Details card's counter, title, meta, description, tags and button, in that order. The Cascade does not wipe.
- It happens once per section per page load. On a later return the elements are already in place and only the Passage plays.
- Elements have no exit of their own: they leave in depth with their layer.
- Intro's entrance on page load stays as it is.
- About is empty. Its Passage is built and tested against the empty section; its elements' entrance is decided when it has content.

### The Planet

- It is the dot planet that is in Intro's top-right corner today. It moves out of Intro and stays fixed to the screen, in the same place and at the same size, behind all three sections.
- It is completely still: it does not turn, drift or scale with the scroll.
- It is always the rearmost layer. In Journey the Details card and the Cases cover it where they meet, and the Veil covers it as it covers the Cascade. It never moves or shrinks to avoid anything.
- It still keeps the Name heading free of dots while Intro is on screen.

### Interaction

- During a Passage neither of its two sections answers the pointer or the keyboard. A Case cannot be picked up and the Cascade cannot be moved until Journey has fully arrived.
- The Connect bubble does not change: fixed, on top, and usable at any time.
- An anchor (`/#journey`, `/#about`) lands on its section fully arrived, with the Passage into it complete. For Journey that is the first Case active.

### Mobile

The same Passages with the same model, with gentler values (less scale).

### With reduced motion or without JavaScript

The page is exactly as it is today: sections one under another, plain vertical scroll, no Passage, and the Planet inside Intro, scrolling away with it. The Passage is a progressive enhancement, as the Cascade is.

## Decisions

- CSS transforms on the HTML sections. Not a single WebGL scene for the whole page: the text stays real HTML.
- A script of our own writes each Passage's progress into a CSS custom property, and CSS does the transforms. No GSAP, no Lenis, no new dependency. It is the pattern `journey.ts` already uses. GSAP was considered for its timelines and turned down by Sergio.
- Sections are held in place with `position: sticky`, as Journey's stage is. Sections stay direct children of `main`.
- The Passage's values (length, scale, opacity, each layer's range) live in one file, with separate desktop and mobile values. No settings panel.
- Tests assert behaviour, not values, because the values will be tuned by eye:
  - half-way through a Passage both sections are visible;
  - at its end the section left behind is not visible and cannot be clicked;
  - the Planet's position is the same at every scroll position;
  - with reduced motion the page behaves as today;
  - the Cascade's and the Held Case's tests pass unchanged.
- No ADR: with no library, none of these choices is hard to reverse.
- Branch `scroll-depth` from `v2.0`; each ticket's PR goes into `v2.0`.

## Out of Scope

- The scene's camera making Journey's arrival, with the Cases coming from the back in 3D.
- A wipe out, or any exit animation of single elements.
- The content of About and its elements' entrance.
- Any movement of the Planet.
- Changes to the Connect bubble.
- A settings panel for the Passage.

# Pick up, turn and open a Case

Status: ready-for-agent

## Problem Statement

A **Case** in the **Cascade** can only be looked at from the front. The model was built to be turned and opened (ADR 0001 accepted physical glass for that reason), and it has a **Back cover**, two **Spines** and, in Blender, an interior with a **Disc**, but the visitor never sees any of it. Sergio wants the visitor to pick the **Active Case** up, turn it and open it.

## Solution

The visitor picks the Active Case up out of the Cascade. It becomes the **Held Case**: it comes to the foreground, closed, and can be turned. A second click opens it like a book: the lid lies almost flat to the left with the **Details card** over it, and the Disc sits on the tray to the right.

The reference for the turn and the opening is `github.com/annnguyentt/vibe-coding`, folder `cd-case`. It shows a single case, so picking up, the veil and putting back are this project's own design.

### States

`data-case` on the scene's canvas carries the state: `cascade`, `held`, `open`. Tests read it, as they read `data-glass`.

- **In the Cascade → held.** A click on the Active Case, or the Details card's button. A click on any other Case still only moves the Cascade to it.
- **Held → open.** A click on the Held Case, or the button.
- **Open → held.** A click on the Held Case.
- **Held or open → in the Cascade.** Esc, a click outside the Case, the button when open, scrolling, or the arrow keys. An open Case closes on its way back, in one gesture. The scroll is never locked: it goes on, and the Held Case is put back.

### Picking up

- The Held Case moves towards the camera and to the centre of the stage.
- The other Cases stay where they are behind a paper-coloured veil inside the scene, between the Cascade and the Held Case. No blur.
- The Details card stays on the right while the Case is closed.
- The Held Case stops floating and stops tilting toward the cursor. The Cascade behind it carries on.
- Over the Active Case the cursor is a hand. There is no hint text and no attention animation.

### Turning

- While a Case is held and closed, any drag on the stage turns it and does not move the Cascade. A drag and a click are told apart by distance, as today.
- The turn is free about the vertical axis, so the Back cover and both Spines can be looked at. The vertical tilt is limited. The Case stays where the visitor leaves it: no spring back.
- An open Case does not turn.

### Opening

- From the front, the Case makes one full turn while the lid opens to about 175 degrees, as the reference does. If the visitor left it turned, it comes to the front the short way and then opens.
- The open Case moves right and shrinks as much as it needs for the whole spread to sit centred.
- The Details card moves from the right to a fixed column on the left, over the open lid, with its current size and style. The open pose is tuned so the lid sits behind it; the card never measures the scene.
- The Disc is plain silver and still, on the tray.
- Starting times, from the reference: 2.3 s to open, 1.95 s to close.
- The Case never opens on its own.

### Interruptions

- A click during the opening is kept, and the Case closes when the opening ends.
- Scrolling, an arrow key or Esc during any animation reverses it from where it is, without waiting.
- If the section leaves the screen, or the window crosses the mobile width, the Case is back in the Cascade without animation.

### Keyboard and assistive technology

- The Details card has a real button. Its label follows the state: "Pick up" in the Cascade, "Open" when held and closed, "Put back" when open.
- Esc puts the Case back from either state.
- Turning is for the pointer only.

### Mobile

Below 768px the open Case fits the width in the upper part of the screen, and the Details card stays at the bottom in its compact form. It does not move over the lid.

### Without 3D or with reduced motion

Nothing changes: the flat list stays, with no button.

## Decisions

- One GLB replaces the current one. The lid and the Cover booklet hang from the hinge; the detailed tray, the hub and the Disc are in the file but drawn only for the Held Case. The other Cases draw what they draw today. This replaces the earlier plan of a second GLB.
- The hinge keeps its pivot, on the lid's front-left edge: the lid reaches 175 degrees there without touching anything. Open, the lid stands one Case thickness nearer the viewer than the tray, where a real case lies flat. A pivot at the back, as on a real case, needs the strip and the lid's edges remodelled and changes how the closed Case looks, so it is left out.
- The Details card stays HTML. Printing the text inside the booklet would blur it and duplicate the content.
- The held pose, the open pose and the durations go in the `?settings` panel, with separate desktop and mobile values.
- No ADR: none of these choices is hard to reverse.
- Branch `held-case` from `v2.0`; each ticket's PR goes into `v2.0`.

## Out of Scope

- A link that opens the page with a Case held or open.
- Taking the Disc out, or spinning it.
- The Disc's label.
- The final design of the Back cover.
- Anything printed on the inside of the Cover booklet.

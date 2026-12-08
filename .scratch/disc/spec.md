# The Disc's design

Status: ready-for-agent

## Problem Statement

The **Disc** seen in an open **Held Case** is a plain silver disc with no centre detail. Sergio wants it to look like the reference: a thin graphite disc with a silver edge, a clear centre moulded in concentric rings, and a glossy face with a green, violet and blue iridescence that changes with the angle. The reference's stickers are left out.

## Solution

The Disc is the same in every **Case** and carries nothing of the project.

### Disc face

- Glossy graphite, a couple of steps lighter than the **Tray**'s matte black (`#141414`). It softly reflects the studio's light bars.
- The Disc stands out from the Tray by its gloss and its silver edge more than by its tone.
- The Disc's edge is silver, and a hair-thin silver rim runs round the outside of the Disc face.

### Sheen

- Three or four soft wedges of light that fan out from the centre of the Disc face to its edge, in green, violet and blue only. No warm tones, and no full rainbow.
- The wedges are bright and soft-edged, at a strength of 0.62. The Disc face stays graphite between them.
- The **Sheen** stops at the **Clear ring**.
- It changes with the angle the Disc is seen from, so it moves while the Case makes its turn to open.
- While the Case is open, it follows the pointer: the wedges turn about the Disc's centre as the pointer moves sideways, about 30 degrees from one side of the scene to the other, and shift between green, violet and blue as it moves up and down. It reads as tilting a disc in the hand, not as spinning it.
- When the pointer leaves the scene, the Sheen eases back to rest.
- On screens without a pointer the Sheen only changes during the opening and is still once the Case is open.

### Clear ring

- Clear plastic round the centre hole, the same material as the **Glass**, moulded in two or three concentric rings. The Tray's black and its hub are seen through it.
- It reflects the studio the rest of the Disc reflects, not the Glass's, which is dark: that is what its moulded rings catch.
- Where the Cascade falls back to glass that only adds reflections, the Clear ring falls back with it. It has no rule of its own.

### Underside

Unchanged: plain silver. The visitor never sees it.

## Decisions

- The Sheen is light the Disc reflects, not print, and stays on the Disc face. ADR 0001 has a consequence saying so; there is no new ADR.
- The Disc is remodelled in `assets/3d/case.blend` and the GLB re-exported: centre hole, Clear ring with its moulded rings, silver rim. Today it is a plain disc of 384 triangles.
- The Sheen's travel with the pointer and its strength go in the `?settings` panel, tuned by eye.
- New glossary terms: **Disc face**, **Sheen**, **Clear ring**. "Hub" stays the Tray's retainer.
- Branch `disc-design` from `v2.0`; each ticket's PR goes into `v2.0`.

## Out of Scope

- Taking the Disc out, or spinning it.
- The Disc's label and any sticker.
- The Disc's underside.
- The Sheen on the Cases in the Cascade, which do not draw the Disc.

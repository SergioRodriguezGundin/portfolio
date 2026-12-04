# 05: The Tray's rim frames the Cover

**What to build:** A rim on the Tray that reaches the lid, so the glass around the Cover rests on black plastic and the Cover is seen in a black frame, as on a real game case. Today the Tray stops 7.2 mm short of the lid and the glass around the Cover has nothing black behind it.

See the spec: `.scratch/ps1-case/spec.md` and the glossary (Case, Tray).

**Status:** ready-for-human

- [x] The rim is black plastic on all four sides of the Cover: a wall above, below and to the right, and a ledge under the glass on the left, between the black strip and the Cover.
- [x] The rim reaches the lid's inner face and its top and bottom walls, with 0.1 mm to spare.
- [x] Every Case draws it, in the Cascade and held, so a Case does not change when it is picked up.
- [x] The Cover keeps its size and the glass stays colourless.
- [x] The lid and the Cover booklet turn from 0 to 175 degrees without passing through the rim.
- [x] Screenshots before and after, in the Cascade and with the Held Case open.
- [x] The GLB's triangle count and file size are measured and written here.

## Comments

**2026-12-04, agent.** Built on `tray-rim` with Blender 5.1.2 run without its window, by a script that is not kept. No web code changed.

The rim is a part of its own, `borde_bandeja`, under `base_trasera`. `case-model.ts` already has every Case draw whatever is not under a tray node, so both trays share the one rim and the scene's code is as it was. It has no bevel: joined into the two trays it took their bevel and the GLB came to 126,188 bytes and 3,078 triangles, over the spec's 100 KB.

Its shape, in mm from the centre of the closed Case (x right, y up, z towards the front):

- Top and bottom walls: y 62.9 to 63.9, from the strip to x 69.5, up to z 7.4. The Cover ends at y 62.7 and the lid's walls start at 64.0; the lid's inner face is at z 7.5.
- Right wall: x 68.9 to 69.5, between the other two, up to z 7.4.
- Left ledge: x -56.3 to -54.0, up to z 3.2 only. The lid's hinge rail sits on it at z 3.3 and sweeps the space above it as the lid opens.
- For the same reason the top and bottom walls step down to z 4.7 and then 3.2 over their first 6 mm by the hinge.
- Each of those two walls has two notches down to z 5.0, 13.2 mm wide, where the lid's tabs come down.

Measured:

- `public/models/case.glb`: 2,102 triangles, 91,788 bytes, no compression, no images. Before: 1,958 triangles, 84,484 bytes.
- The rim is 144 triangles. A Case in the Cascade goes from 750 to 894.
- With the same export settings the unchanged `case.blend` gives the old GLB byte for byte, so nothing else in the file moved.

The lid and the booklet were turned through 42 angles from 0 to 175 degrees (every half degree to 1, every degree to 5, then every 5) and tested, triangle against triangle, with the rim, both trays, the strip, the back shell, the hub, the Disc and the Back cover sheet. Nothing intersects. As a control, turned 10 degrees the wrong way the lid intersects all of them.

Screenshots at 1280 x 800, physical glass, in `.scratch/ps1-case/screenshots/`: `12-tray-rim-cascade-before.png` and `-after.png`, `13-tray-rim-open-before.png` and `-after.png`, `14-tray-rim-held-turned-after.png`.

What is still white: the lid's own walls, 1.2 mm of glass seen edge on around the black frame, and the frame's four notches. Nothing black can go under the walls, since they are the outside of the Case and turn with the lid. They are drawn pure white rather than as clear glass over the page because the physical glass has nothing opaque to show there; that is the scene's glass, not the model, and was so before this ticket.

`pnpm check` not run here; CI runs it on the PR.

**2026-12-04, agent, later.** The white edge is gone; Sergio asked for it in the same PR.

Why it was white: with a see-through canvas, three.js r187 clears the picture that physical glass reads from to white at half alpha, and the glass was drawn solid. So wherever a Case's glass had nothing of the scene behind it (the lid's walls, the back shell's walls, the rim's notches) it came out white.

The glass material in `cascade-scene.ts` now takes that white back out of what it reads and is as clear there as the picture is empty, so the page shows through it with the reflections over it (`seeThroughToThePage`). It patches two of three.js's shader chunks and throws if the lines it replaces are gone, so an upgrade of three.js that changes them fails loudly instead of bringing the white back. The fallback glass is untouched.

It also changes what the Held Case's glass shows where none of that Case is behind it: the Cascade under its Veil, as drawn, instead of white.

Screenshots replaced with the corrected glass: `12-tray-rim-cascade-after.png`, `13-tray-rim-open-after.png`, `14-tray-rim-held-turned-after.png`. The bright strip still seen down the left edge of a Case is the back shell's wall reflecting one of the studio's light bars.

No console errors on the page. `pnpm check` again left to CI.

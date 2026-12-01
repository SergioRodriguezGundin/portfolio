# 01: One GLB with the interior and a hinge that opens flat

**What to build:** The lid in `assets/3d/case.blend` checked to open to about 175 degrees, and one exported GLB that replaces the current one and carries the interior: the detailed tray, the hub and the Disc. The Cascade must look as it does today.

See the spec: `.scratch/held-case/spec.md`.

**Status:** ready-for-human

- [x] In Blender the lid, with the Cover booklet, turns from 0 to about 175 degrees without passing through the strip or the back shell; a screenshot shows it closed, half open and fully open.
- [x] `public/models/case.glb` keeps the lid and the Cover booklet under the hinge node, so the web can turn them together.
- [x] The GLB holds the detailed tray, the hub and the Disc, each told apart from the closed Case's parts by node or material name.
- [x] The Disc has its own material name; the scene gives it a plain silver material.
- [x] `case-model.ts` gives the scene the hinge's pivot and which parts turn with it, and which parts are interior.
- [x] The Cases in the Cascade draw the same parts as before: no interior, and the same frame cost. A screenshot of the Cascade matches the current one.
- [x] The GLB's triangle count and file size are measured and written here.
- [x] `pnpm check` passes.

## Comments

**2026-12-01, agent.** Built on `held-case` with Blender 5.1.2 through the MCP connector. Not committed yet.

The hinge keeps its pivot. The ticket first asked for the pivot to be redone, on the guess that the lid could not pass 110 degrees. Measured, it can: with the pivot on the lid's front-left edge, the lid and the booklet were turned through 17 angles from 0 to 175 degrees and tested, triangle against triangle, with the back shell, the strip, the detailed tray, the hub, the Disc and the Back cover sheet. Nothing intersects. At 180 degrees the lid's outer face lies in the plane of the strip's front, so 175 is the limit.

A pivot at the back, where a real case has it, was tried at five positions. In all of them the lid's top and bottom edges sweep through the strip, because the strip is as tall as the lid. It would need the strip shortened and ears added to the lid, which changes the closed Case, so it is left out. The cost of keeping the front pivot: open, the lid stands one Case thickness (17.4 mm) nearer the viewer than the tray, where a real case lies flat.

`assets/3d/case.blend` is unchanged. It already had unsaved changes in the open Blender session before this ticket; they are not this ticket's and were left unsaved.

Screenshots, in `.scratch/held-case/screenshots/`: `01-closed.png`, `02-open-90.png`, `03-open-175.png`. The Disc shows the lettered test grid there; on the web it is plain silver.

Measured:

- `public/models/case.glb`: 1,958 triangles, 84,484 bytes, no compression, no images. Before: 750 triangles, 20,748 bytes.
- The closed Case's parts are the same 750 triangles: lid 490, back shell 154, strip 44, plain tray 44, Cover booklet 12, Back cover sheet 6.
- The interior adds 1,208: detailed tray 512, hub 312, Disc 384.

What the GLB gives the scene:

- Nodes: `caja` > `base_trasera` > (`banda_negra_frontal`, `bandeja_cd` > (`cd`, `reten_central`), `bandeja_cd_simple`, `inserto_trasero`, `bisagra` > `tapa_frontal` > `folleto_portada`).
- New material names, both on the Disc: `cd_etiqueta` and `cd_cara_lectura`. The scene gives both the same silver.

In the code:

- `loadCaseModel()` now returns the parts and the hinge: a point on its vertical axis, at (-0.561, 0, 0.087) in scene units.
- Each part says where it is drawn (`every`, `cascade` for the plain tray, `held` for the interior) and whether it turns with the lid. The geometry is still in its place in the closed Case.
- The Cascade scene draws every part that is not `held`, which is what it drew before. Nothing draws the interior or turns the lid until ticket 04.

Checked in the browser at 1009 x 768: the Cascade is drawn as before the change (the same count of dark pixels in a reduced copy of the canvas, 4,554 to 4,558 against 4,559 to 4,560, the difference being the float), with physical glass and no console errors.

`pnpm check`: 0 type errors, 108 Playwright tests pass.

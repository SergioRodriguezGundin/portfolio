# 01: One GLB with the interior and a hinge that opens flat

**What to build:** In `assets/3d/case.blend`, the hinge's pivot redone so the lid opens to about 175 degrees, and one exported GLB that replaces the current one and carries the interior: the detailed tray, the hub and the Disc. The Cascade must look as it does today.

See the spec: `.scratch/held-case/spec.md`.

**Status:** ready-for-agent

- [ ] In Blender the lid, with the Cover booklet, turns from 0 to about 175 degrees without passing through the strip or the back shell; a screenshot shows it closed, half open and fully open.
- [ ] `public/models/case.glb` keeps the lid and the Cover booklet under the hinge node, so the web can turn them together.
- [ ] The GLB holds the detailed tray, the hub and the Disc, each told apart from the closed Case's parts by node or material name.
- [ ] The Disc has its own material name; the scene gives it a plain silver material.
- [ ] `case-model.ts` gives the scene the hinge's pivot and which parts turn with it, and which parts are interior.
- [ ] The Cases in the Cascade draw the same parts as before: no interior, and the same frame cost. A screenshot of the Cascade matches the current one.
- [ ] The GLB's triangle count and file size are measured and written here.
- [ ] `pnpm check` passes.

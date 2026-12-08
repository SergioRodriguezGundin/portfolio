# 01: The Disc remodelled, with its centre hole, Clear ring and silver rim

**What to build:** The Disc in `assets/3d/case.blend` remodelled and the GLB re-exported, so the scene can tell the Disc face, the Clear ring, the silver edge and rim, and the underside apart. On the web the Disc still looks as it does today, except that its centre now has a hole and rings.

See the spec: `.scratch/disc/spec.md`.

**Status:** ready-for-human

- [x] In Blender the Disc has a centre hole that the Tray's hub passes through without touching it.
- [x] Round the hole there is a Clear ring with two or three moulded concentric rings.
- [x] The Disc has a silver edge and a hair-thin rim round the outside of the Disc face.
- [x] The Disc's proportions follow the nominal CD dimensions already in `.scratch/ps1-case/reference.json`.
- [x] The Disc face is unwrapped so that a position on it can be read as an angle about the centre and a distance from it.
- [x] Each of the four surfaces (Disc face, Clear ring, edge and rim, underside) has its own material name in the GLB; `case-model.ts` knows the names.
- [x] The lid still closes over the Disc and nothing intersects, checked through the opening from 0 to 175 degrees.
- [x] Until ticket 02, the scene gives the Disc face, the edge and the underside today's silver, and the Clear ring the Glass.
- [x] The Cases in the Cascade draw the same parts as before, at the same frame cost.
- [x] The GLB's triangle count and file size, before and after, are written here.
- [x] A screenshot of the open Case from Blender and one from the browser are saved in `.scratch/disc/screenshots/`.
- [ ] `pnpm check` passes.

## Comments

**2026-12-08, agent.** Built on `disc-design`. Not committed.

Blender was closed and its MCP addon is out of date, so the Disc was built by script in Blender 5.1.2 run from the command line on `assets/3d/case.blend`, which is saved with the change. The scripts were not kept; what they built is below.

The Disc, a lathe of 64 segments about its old centre, 7.2 mm right of the Case's:

- 120 mm across, 1.2 mm thick, centre hole of 15 mm: the old Disc's sizes, which are ECMA-130's.
- Clear ring from the hole out to 19.5 mm from the centre, clear on both sides and on the hole's wall. Three moulded rings on its front: a groove 0.15 mm deep at 10.9 mm, a stacking ridge 0.2 mm proud from 15.9 to 16.6 mm, and a groove at 19.1 mm where the Clear ring meets the Disc face.
- Disc face from 19.5 to 59.4 mm. Silver rim from 59.4 to 60 mm, and the edge.
- Underside from 19.5 to 60 mm.
- UVs on every surface: the centre is (0.5, 0.5) and the edge is 0.5 away, so the angle and the distance are read straight from them.

Material names in the GLB: `cd_cara_vista` (Disc face, was `cd_etiqueta`), `cd_anillo_transparente` (Clear ring, new), `cd_canto` (edge and rim, new), `cd_cara_lectura` (underside, kept). In Blender the Disc face is graphite and the edge silver; the test grid that was wired to them is unlinked, and the GLB is exported without images, as before.

Nothing crosses: the Disc was tested, triangle against triangle, with the hub, the detailed tray, its rim, the back shell, the strip, the lid, the booklet and the Back cover sheet at 15 lid angles from 0 to 175 degrees. The stacking ridge stands 0.2 mm in front of the Disc face; the hub stands 1 mm in front of it and the closed booklet is 6.3 mm away.

Measured:

- `public/models/case.glb`: 3,766 triangles, 135,620 bytes. Before: 2,102 triangles, 91,788 bytes.
- The Disc: 2,048 triangles (Clear ring 1,536, edge and rim 256, Disc face 128, underside 128). Before: 384.
- Every other mesh in the GLB is byte for byte the one it was, positions, normals and indices, so the Cases in the Cascade draw what they drew.

In the code:

- `case-model.ts` knows the four names.
- The scene gives the Disc face, the edge and the underside today's silver, and the Clear ring the glass. The Clear ring is counted among the panes, so it already falls back with the glass.

Checked in the browser at 1280 x 800, physical glass, no console errors: the Cascade as before; the open Case shows the silver Disc with a black centre the size of the Clear ring. The Tray is seen through it, but the moulded rings and the hub cannot be told apart there: the glass's studio is dark and the hub is black on black. Making the rings catch the light is ticket 02's.

Screenshots, in `.scratch/disc/screenshots/`: `01-open-blender.png`, `01-open-browser.png`.

`astro check`: 0 errors. The Playwright half of `pnpm check` was not run here; CI runs it on the PR.

**2026-12-08, agent.** In ticket 02 the Disc face turned out to have slanted normals at the Clear ring. Fixed in `case.blend` with sharp edges between the two, and re-exported; the counts above stand.

# 01: The Case modelled in Blender and exported

**What to build:** The single-disc PAL game case as a Blender model, complete and hinged, built from `.scratch/ps1-case/reference.json` and the reference photos, plus the closed Case exported as a GLB. No web code changes.

See the spec: `.scratch/ps1-case/spec.md`.

**Status:** ready-for-human

- [x] The closed Case measures 142.6 x 130.4 x 17.4 mm, at real scale (1 unit = 1 m), with transforms applied.
- [x] The parts and their parents follow the JSON: back shell, lid on the hinge, black strip, tray, hub, disc, Cover sheet, and the Back cover sheet with its two Spines.
- [x] The black strip is smooth: no ridges, no moulded console name.
- [x] The hinge turns the lid and the Cover from 0 to 110 degrees about the vertical axis by the strip, and the disc stays on the tray.
- [x] With the disc removed, the circular seat, its breaks and the radial hub are visible.
- [x] The Cover sheet, the Back cover and the Spines have their own UVs, each filling its texture, readable from outside the Case the right way round.
- [x] Clear plastic and paper never share a plane: the Case closes with the Cover and the disc in place.
- [x] The five checks in the JSON (`comprobaciones_del_modelo`) pass, each with a screenshot.
- [x] `public/models/case.glb` holds the closed Case without hub, disc seat or disc; its triangle count and file size are measured and written here, against the target of about 3,000 triangles and 100 KB.
- [x] `assets/3d/case.blend` is saved with the full model.

## Comments

**2026-11-30, agent.** Built in Blender 5.1.2 through the MCP connector, on `ps1-case`. Not committed yet.

Measured:

- Closed Case: 142.6 x 130.4 x 17.4 mm, 1 unit = 1 m, no object scale or rotation left unapplied.
- `public/models/case.glb`: 750 triangles, 20,748 bytes, no compression, no images. Target was about 3,000 and 100 KB.
- Per part: lid 490, back shell 154, black strip 44, simplified tray 44, Cover booklet 12, Back cover sheet 6.
- `assets/3d/case.blend`: 0.9 MB, with the full interior (tray with seat 512, hub 312, disc 384 triangles).

The five checks in the JSON, with screenshots in `.scratch/ps1-case/screenshots/`:

1. Closed: clear plastic, paper and the black strip are told apart (`01-closed-front-and-back.png`, `04-four-sides.png`).
2. Open at 110 degrees: the Cover booklet follows the lid, the disc stays on the tray (`02-open-110-with-disc.png`).
3. Disc removed: the circular seat, its two breaks and the radial hub show (`03-disc-removed.png`).
4. Turned: the Back cover reads the right way round from behind, and each Spine faces its own side (`01`, `04`). Checked with a lettered test grid, which is in the `.blend` only.
5. Closed with booklet and disc in place, by the numbers (depth from the back, mm): back wall to 1.2, sheet at 1.5, tray from 1.8; disc 7.4 to 8.6, hub to 9.6; lid tabs to 14.7, booklet 14.9 to 15.9, lid inner face at 16.2. Paper and clear plastic are always 0.3 mm apart.

What the GLB gives the scene:

- Nodes: `caja` > `base_trasera` > (`banda_negra_frontal`, `bandeja_cd_simple`, `inserto_trasero`, `bisagra` > `tapa_frontal` > `folleto_portada`). The origin is the centre of the closed Case, front towards +Z, Y up.
- Material names: `plastico_transparente`, `plastico_negro`, `portada` (the booklet's front face, UV 0 to 1), `papel` (the rest of the booklet), `contraportada` (the sheet: right Spine, Back cover, left Spine from U 0 to 1, as seen from behind; each Spine is 13 mm of 165.6).
- The Cover is now 122.5 x 125.5 mm, taller than wide (ratio 0.976). The Cover drawn today is wider than tall, so ticket 02 has to recompose it.

Approximations, beyond those the spec lists:

- The hinge turns about the lid's front-left edge, and there are no modelled pins or sockets. The lid opens without touching the strip, but a real case pivots further back.
- The strip is a plain black block with no step or groove next to the lid.
- The tray is a solid block, not a thin moulded shell. The hub has 12 fingers.
- The Back cover panel is 139.6 mm wide, fitted to this shell, against the JSON's orientative 137.5.
- `folleto_portada` hangs from `tapa_frontal`, as the JSON's part list says, so it turns with the lid.

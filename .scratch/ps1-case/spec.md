# The Case as a real 90s game case

Status: ready-for-agent

## Problem Statement

A **Case** in the **Cascade** is five boxes built in code: 142 x 125 x 10 mm, with grip ridges down its black strip. It reads as a game case from the front, but it is thinner than the real thing, the ridges are invented, its glass is reflections painted over the **Cover**, and it has no back. Sergio wants the Case to be a faithful recreation of the single-disc PAL game case of the 90s, and later to let the visitor pick a Case up, turn it and open it.

## Solution

The Case becomes a model built in Blender from `.scratch/ps1-case/reference.json` and the reference photos, exported to a GLB that the Cascade loads once and shares between all Cases.

- Real size: 142.6 x 130.4 x 17.4 mm. The black strip is smooth, with no ridges and no moulded console name.
- In Blender the Case is complete and hinged: back shell, lid, black strip, tray, the star-shaped hub, a removable disc, and a hinge that opens the lid to 110 degrees with the Cover following it.
- On the web the Case stays closed. The GLB carries the shell, the lid, the strip, a simplified tray and the surfaces that take print. The hub, the disc seat and the disc are not exported.
- The glass is a physical material (transmission, IOR 1.58, 1.2 mm thick). A phone that cannot keep the Cascade smooth falls back to glass that only adds reflections. See ADR 0001.
- The **Cover** keeps its design. A Case gains a **Back cover** and two **Spines**, one printed sheet, with a provisional design: the project's brand colour and its name.
- While the GLB loads, or if it fails, Journey shows what it shows when the browser cannot draw 3D.

## Decisions

- Target for the exported GLB: about 3,000 triangles and under 100 KB, no Draco or meshopt. Bevels are one segment and only on silhouette edges; smoothing comes from normals. If the export is over, detail is cut before compression is added. The measured numbers go in ticket 01.
- Materials stay in the scene's code. The GLB gives geometry and material names only.
- Files: `assets/3d/case.blend` (source), `public/models/case.glb` (export), `.scratch/ps1-case/reference.json` (reference). The reference photos are third-party art and stay out of the repo.
- The name on a Spine reads top to bottom on both. No photo of a real spine was available; flip it if one shows otherwise.
- The agent proposes new camera, spacing and size values for the thicker Case, checked on desktop and mobile; Sergio fine-tunes them with the settings panel.
- Branch `ps1-case` from `v2.0`; each ticket's PR goes into `v2.0`.

## Out of Scope

- Selecting, turning and opening a Case on the web. That work exports a second GLB with the full interior.
- The final design of the Back cover.
- The disc's label, and a glossary term for the disc.

## Limits of the reference

- The photo of the open, empty case is a standard music case, not the PAL game case. It is good for the hub and the tray; the thickness and the hinge of the 17.4 mm case are estimates from the JSON.
- There is no photo of the back or of a spine.

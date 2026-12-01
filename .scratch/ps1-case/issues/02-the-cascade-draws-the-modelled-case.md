# 02: The Cascade draws the modelled Case

**What to build:** Each Case in the Cascade is the GLB from ticket 01 in place of the boxes built in code, with its Cover on the model's Cover sheet. The glass keeps its current look in this ticket.

See the spec: `.scratch/ps1-case/spec.md`.

**Blocked by:** 01 (The Case modelled in Blender and exported).

**Status:** ready-for-human

- [x] The GLB is loaded once and its geometry is shared by all Cases.
- [x] Each Case shows its own Cover behind the glass, the right way up and not mirrored.
- [x] The ridges and the code-built boxes are gone.
- [x] While the GLB loads, or if it fails to load, Journey shows what it shows when the browser cannot draw 3D; a Playwright test covers the failure.
- [x] Clicking a Case still finds the right one.
- [x] New camera, spacing and size values for the thicker Case are proposed for desktop and mobile, with a screenshot of each.
- [x] `pnpm check` passes.

## Comments

**2026-11-30, agent.** Built on `ps1-case`. Not committed yet.

- `src/scripts/case-model.ts` loads `public/models/case.glb` once and gives the scene its parts, each geometry already in place and in scene units (1 m = 10 units, so a Case is 1.426 x 1.304 x 0.174 before `size`). All six Cases draw the same geometries; only the Cover's print is per Case.
- Materials are still the scene's, picked by the model's material names. The glass is the same reflections-only material as before, now on the lid and the back shell. The Back cover sheet and the Spines are blank paper until ticket 04.
- The Cover is recomposed at 1000 x 1024 px for the model's 122.5 x 125.5 mm sheet. The layout is proportional, so the flat list's Covers changed shape with it.
- Journey pins and builds the scene only once the GLB is in. Until then, and if it fails, the list stays. Two Playwright tests cover it: the GLB aborted, and the GLB held back and then delivered.
- Clicking a Case: the existing click test passes unchanged on desktop and mobile.

Proposed values for the thicker Case (camera unchanged):

| | size | right | depth |
|---|---|---|---|
| desktop | 1.15 to 1.1 | -0.8 to -0.86 | 0.95 to 1.03 |
| mobile | 1.34 to 1.28 | -0.35 to -0.38 | 1 to 1.08 |

The size drops by the 4% the Case grew in height; the step grows by what the extra thickness takes, so the gap between Cases and the strip of the next Cover on show stay as they were. Screenshots: `screenshots/05-cascade-desktop.png` (1280 x 800), `screenshots/06-cascade-mobile.png` (375 x 812). On mobile the Active Case still runs off the right edge and under the details card, as it did with the old values; that framing is left for Sergio to tune.

`pnpm check`: types pass, 98 Playwright tests pass. The tests were run on port 4339 with a temporary config, because a dev server from another session was holding 4322.

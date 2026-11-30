# 02: The Cascade draws the modelled Case

**What to build:** Each Case in the Cascade is the GLB from ticket 01 in place of the boxes built in code, with its Cover on the model's Cover sheet. The glass keeps its current look in this ticket.

See the spec: `.scratch/ps1-case/spec.md`.

**Blocked by:** 01 (The Case modelled in Blender and exported).

**Status:** ready-for-agent

- [ ] The GLB is loaded once and its geometry is shared by all Cases.
- [ ] Each Case shows its own Cover behind the glass, the right way up and not mirrored.
- [ ] The ridges and the code-built boxes are gone.
- [ ] While the GLB loads, or if it fails to load, Journey shows what it shows when the browser cannot draw 3D; a Playwright test covers the failure.
- [ ] Clicking a Case still finds the right one.
- [ ] New camera, spacing and size values for the thicker Case are proposed for desktop and mobile, with a screenshot of each.
- [ ] `pnpm check` passes.

## Comments

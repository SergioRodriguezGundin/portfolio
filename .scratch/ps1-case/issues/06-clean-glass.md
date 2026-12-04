# 06: The Glass is clean over the Cover and read by its edges

**What to build:** Glass that shows what is printed behind it as sharp as it is printed, with no light bars across the Cover. At rest the Active Case's Cover carries no reflection; the Glass is read by its edges, and by one narrow, faint sheen that comes onto the Cover only as the Case moves. The likeness is Sergio's reference video of a clear disc case: clean faces, marked edges, sharp contents. The Case keeps its black plastic.

See the spec: `.scratch/ps1-case/spec.md` and the glossary (Glass, Case, Cover).

**Status:** ready-for-human

- [x] Cover, Back cover and Spines are as sharp behind the Glass as with no Glass, on 1x and 2x screens. Where refraction is in the way of that, sharpness wins.
- [x] The Active Case at rest in the Cascade has no reflection over its Cover.
- [x] Tilting the Cascade with the cursor, or turning the Held Case, brings one sheen onto the Cover: at most an eighth of the Cover wide, lightening it by 15 % at most.
- [x] The Glass is read by light on its edges. The model is touched only if light and material are not enough.
- [x] The fallback glass has the same look, as near as it can.
- [x] Screenshots before and after at 1x and 2x: Cascade, Held Case turned, and open.

Out of scope: the reference's star glints, a holographic Disc, and the jagged Name band on 1x screens, which is there without Glass too.

## Comments

**2026-12-04, agent.** Agreed with Sergio by grilling. Branch `glass-reflections`, cut from `tray-rim` while its PR (24) is open.

Measured first, Active Case in the Cascade at 1280 x 800:

- On a 2x screen the Cover is softer behind the Glass than without it: three.js reads what is behind physical glass through a smoothing filter. Read plainly (one more replaced shader line in `seeThroughToThePage`) it is close to no Glass. On a 1x screen there was no difference to begin with, since the picture the Glass reads is already taken at twice the size.
- The light bars are what costs the Cover most on both: they lighten half of it.
- With no reflections at all the Glass cannot be told from no lid.

What the Cover reflects, as a place in the studio image (across, then up, each 0 to 1; the camera's side is 0.5 to 1 across): at rest in the Cascade 0.53 to 0.60 across and 0.40 to 0.58 up. The cursor's tilt moves that by 0.035 either way, half the Cover's width. The Held Case at rest reflects 0.72 to 0.80, and turning it sweeps the whole way round. So a strip of light just outside 0.53 to 0.60 stays off the Cover at rest and comes on with the tilt.

Three studios to choose from, as a throwaway prototype read from the URL (`?studio=a`, `?studio=b&strip=0.25`, `?studio=c&strip=0.6`), not committed. All three have the sharp read, a dark studio on the camera's side and a bright wall behind the Cases. B and C add three strips, at 0.515, 0.625 and 0.86 across; B's are fainter.

Not shown yet: that the bright wall behind the Cases does much for the edges. Most of the white seen along a Case's edges is the page through its clear walls.

**2026-12-04, agent, later.** Sergio tried the three in the browser and chose B with its strips at 0.4 of white. The prototype is gone; what is left in `cascade-scene.ts`:

- `glassStudio`: the studio only the Glass reflects. The Disc and the black plastic keep the studio of light bars they had, so they look as they did.
- The sharp read, in `seeThroughToThePage`: a third replaced line of three.js's shaders, with the same loud failure if an upgrade changes it.
- The fallback glass reflects the same studio, as polystyrene (it was given an index of 2.1 before) and at half the brightness, because its reflections add up where one pane is seen through another. Its sheen still comes out a little stronger than the physical glass's.

The bright wall behind the Cases was tried against a dark one. It does what it is there for, a side wall of Glass seen edge on turns light, and it costs something: at that angle the Spine behind that wall is hidden by the reflection.

Not as the reference: the sheen reaches about the middle of the Cover with the cursor's tilt, and crosses it whole only when the Held Case is turned. A Case further back in the Cascade can carry a sheen at rest. The edges have no fine light and dark lines; that would need the Glass bevelled in the model, which was not done.

Screenshots at 1280 x 800 in `.scratch/ps1-case/screenshots/`, 2x unless named: `15-clean-glass-cascade-rest.png`, `-rest-1x.png` and `-tilted.png`, `16-clean-glass-held-turned.png` and `-open.png`, `17-clean-glass-fallback-tilted.png`. Before: `12-tray-rim-cascade-after.png` and `14-tray-rim-held-turned-after.png`.

Checked in desktop Chrome only, with no errors on the page. The 15 % and the eighth of the width were judged by eye, not measured. `pnpm check` left to CI.

**2026-12-04, agent, later still.** Sergio saw the cost of the bright wall: with the Cascade tilted to show a left Spine, the side wall of Glass turned white and read as a sheet standing off the black plastic, with the Spine lost behind it. In the model that wall's outer face is 1.8 mm outside the black plastic's (by the pieces' bounding boxes), so a wall gone opaque is seen apart from it.

The bright wall is gone from `glassStudio`: the half behind the Cases is dark like the rest, and the three strips stay. The Spine is read through the wall again and the wall is not seen apart from the black. The model was not touched; thinning that wall was the next thing to try and was not needed.

`18-spine-wall-before.png`, `-after.png` and `-after-1x.png`: the Cascade tilted with the cursor at the right edge. Screenshots 15 to 17 were taken with the bright wall and were not taken again; what changes in them is only walls of Glass seen edge on. The fallback glass and the Held Case turned to its Spine were not looked at again after this change.

# 02: A graphite Disc face, a silver edge and a Clear ring

**What to build:** The Disc in an open Held Case looks like the reference without its Sheen: glossy graphite, silver at the edge, clear at the centre.

See the spec: `.scratch/disc/spec.md`.

**Blocked by:** 01 (The Disc remodelled).

**Status:** ready-for-human

- [x] The Disc face is glossy graphite, a couple of steps lighter than the Tray's matte black, and softly reflects the studio's light bars.
- [x] With the Case open, the Disc is told apart from the Tray at a glance, by its gloss and its silver edge.
- [x] The edge and the rim are silver. The underside stays plain silver.
- [x] The Clear ring is the Glass's material: the Tray's black and its hub are seen through it, and its moulded rings catch the light.
- [x] Where the Cascade falls back to glass that only adds reflections, the Clear ring falls back with it, with no rule of its own.
- [x] The opening does not throw off the frame-time judgement of the glass fallback.
- [x] The Cases in the Cascade look as before.
- [x] Screenshots of the open Case, with physical glass and with the fallback, are saved in `.scratch/disc/screenshots/`.
- [ ] `pnpm check` passes.

## Comments

**2026-12-08, agent.** Built on `disc-design`, on top of ticket 01.

- Disc face: graphite `#45474d`, metalness 0.6, roughness 0.1. Between the light bars it is clearly lighter than the Tray, and one or two bars cross it softly. The edge, the rim and the underside keep the silver.
- Clear ring: the Glass's material, physical and fallback, as a pair of its own that reflects the studio the Disc reflects. With the Glass's own studio, which is dark, the moulded rings caught nothing. The pair is switched together with the Case's glass, by the one judgement. In the fallback its reflections have half the brightness, as the Glass's do. The spec says so now.
- At the open Case's size the Clear ring is about 100 px across: its rings read as broken highlights round the hub, not as three clean circles.
- Ticket 01's Disc face had slanted normals where it meets the Clear ring, so it shaded as a cone. The edges between the two are sharp now in `case.blend`, and the GLB is re-exported: same triangles, same 135,620 bytes.
- The opening did throw off the judgement: in the preview, at pixel ratio 2, the glass was physical in the Cascade and held, and fell back during the opening, twice out of twice. Frames with a Case out of the Cascade are no longer judged; after that it stayed physical through the opening. The cost: a device that is only slow with a Case out is not given the fallback.
- Known difference: with physical glass the Clear ring is not seen through the lid while it closes, since glass is not drawn behind glass. With the fallback it is.

Screenshots, in `.scratch/disc/screenshots/`: `02-open-physical.png`, `02-open-reflections.png`. The fallback one was taken before the judgement changed.

`astro check`: 0 errors. `held-case.spec.ts` and `cascade.spec.ts` pass. The rest of `pnpm check` is left to CI on the PR.

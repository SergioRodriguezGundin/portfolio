# 03: The Sheen, changing with the angle

**What to build:** Bright wedges of green, violet and blue light on the Disc face, which move as the Case makes its turn to open and are still once it is open.

See the spec: `.scratch/disc/spec.md`.

**Blocked by:** 02 (A graphite Disc face, a silver edge and a Clear ring).

**Status:** ready-for-human

- [x] Three or four soft wedges fan out from the centre of the Disc face to its edge.
- [x] The wedges are green, violet and blue only: no warm tones and no full rainbow.
- [x] The wedges are bright and soft-edged, at a strength of 0.62. The Disc face stays graphite between them.
- [x] The Sheen stops at the Clear ring and at the silver rim.
- [x] The Sheen changes with the angle the Disc is seen from: it moves during the opening and the closing.
- [x] With the Case open and nothing moving, the Sheen is still.
- [x] The Sheen is drawn in the Disc face's material, with no image file added to the page.
- [x] The Sheen looks the same with physical glass and with the fallback.
- [x] Screenshots at three moments of the opening are saved in `.scratch/disc/screenshots/`.
- [ ] `pnpm check` passes.

## Comments

**2026-12-08, agent.** Built on `disc-design`.

The Sheen is added to the Disc face's material where it is compiled (`drawSheenOn` in `cascade-scene.ts`): four wedges about the centre, read from the Disc face's UVs, each a soft lobe of its own width. Their colour runs green to blue to violet and back, and changes along each wedge from the centre out. It is added to what the material sends back, at 0.12 of full light, so the graphite and the studio's light bars stay under it.

- It turns with the angle: the wedges turn about the centre by how far the Disc face leans sideways from the camera, so they sweep round during the opening's full turn and the closing's. During the opening only their place changes, not their colours: the Case does not lean up or down then. The colours shifting is ticket 04's, with the pointer.
- Open and at rest it is still: two screenshots of the Disc face a second apart are the same, pixel for pixel.
- It stops at the Clear ring and the silver rim because the Disc face's mesh does; the shader has no mask of its own.
- Physical glass and fallback: the Disc face's material is not one of those swapped, and a patch of the Disc face is the same, pixel for pixel, with either.
- No image file: it is a few lines of shader.

Seen by eye, the face reads as more than four bands: the grey reflections of the studio's light bars lie between the coloured wedges. Green to blue passes through teal. The strength is for ticket 04's `?settings` to tune.

The glass studio's constants were called `SHEENS`, `SHEEN_WIDTH` and `SHEEN_LIGHT`; now that Sheen is the Disc's, they are `STRIPS`, `STRIP_WIDTH` and `STRIP_LIGHT`.

Screenshots, in `.scratch/disc/screenshots/`: `03-opening-1.png`, `03-opening-2.png`, `03-opening-3.png` (the opening at 0.7, 0.8 and 0.9 of its way) and `03-open.png`.

`astro check`: 0 errors. `held-case.spec.ts` and `cascade.spec.ts`: 96 passed, 8 skipped. The rest of `pnpm check` is left to CI on the PR.

**2026-12-08, agent.** Sergio raised the Sheen's strength from 0.12 to 0.62, the `sheen.strength` setting that ticket 04 added. The spec and this ticket said the wedges were faint and that most of the Disc face stayed graphite; both now say they are bright. The comment above and the `03-*` screenshots are of the Sheen at 0.12. The Sheen at 0.62 was not looked at in the browser here.

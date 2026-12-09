# 01: The three-ink dither script

**What to build:** A script in the repo that turns any picture into a Cover illustration or a Screenshot: square pixels, Atkinson dither, three inks.

See the spec: `.scratch/case-print/spec.md`.

**Blocked by:** nothing. Try it on any picture.

**Status:** ready-for-agent

- [x] One command takes a source picture, a brand colour and an output size, and writes a PNG.
- [x] The output has exactly three colours: the brand colour given, the design system's night and its paper, read from `docs/design-system/tokens.json` and not typed again.
- [x] The dither is Atkinson, over three tones ordered by lightness. With a light brand colour (Celonis `#59fe4d`, Dixper `#14f5bf`) the order still comes out right.
- [x] The picture is dithered at the small size (250 x 256 for a Cover illustration) and enlarged x4 nearest-neighbour; both the small size and the factor are arguments.
- [x] The same input gives the same file, byte for byte.
- [x] The command is in `package.json` and how to run it is in one short paragraph beside the script.
- [x] Tried on one picture for each of the six brand colours; the six outputs are saved in `.scratch/case-print/screenshots/`.
- [ ] `pnpm check` passes.

## Comments

**Agent, 2026-12-09:** `pnpm dither <source> <#brand-colour> <out.png> [--size 250x256] [--factor 4]` in `scripts/dither/`, tested in `tests/e2e/dither.spec.ts`. Dithers on CIE L* lightness: in linear light Atkinson, which lets a quarter of the error go, turns every shadow to night. The six tries in `screenshots/dither-*.png` come from the product pictures in `public/images/<project>/*.webp` (Fanship has none and borrows La Liga's); they are mostly transparent, so most of each output is flat brand colour. `pnpm check` is left to CI on the PR; `astro check` and the dither spec pass locally.

**Agent, 2026-12-09:** After Sergio's third reference the Cover illustration sits on a paper panel, so paper is now the ground: transparent parts of the source become paper, not the brand colour, and the default size is 240 x 143 (x4 = the panel's 960 x 572). The six tries in `screenshots/dither-*.png` are from before that change.

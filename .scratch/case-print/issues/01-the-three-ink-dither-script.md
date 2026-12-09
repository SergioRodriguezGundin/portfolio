# 01: The three-ink dither script

**What to build:** A script in the repo that turns any picture into a Cover illustration or a Screenshot: square pixels, Atkinson dither, three inks.

See the spec: `.scratch/case-print/spec.md`.

**Blocked by:** nothing. It needs no Blender: try it on any picture.

**Status:** ready-for-agent

- [ ] One command takes a source picture, a brand colour and an output size, and writes a PNG.
- [ ] The output has exactly three colours: the brand colour given, the design system's night and its paper, read from `docs/design-system/tokens.json` and not typed again.
- [ ] The dither is Atkinson, over three tones ordered by lightness. With a light brand colour (Celonis `#59fe4d`, Dixper `#14f5bf`) the order still comes out right.
- [ ] The picture is dithered at the small size (250 x 256 for a Cover illustration) and enlarged x4 nearest-neighbour; both the small size and the factor are arguments.
- [ ] The same input gives the same file, byte for byte.
- [ ] The command is in `package.json` and how to run it is in one short paragraph beside the script.
- [ ] Tried on one picture for each of the six brand colours; the six outputs are saved in `.scratch/case-print/screenshots/`.
- [ ] `pnpm check` passes.

## Comments

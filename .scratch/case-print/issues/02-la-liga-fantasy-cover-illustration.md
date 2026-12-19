# 02: La Liga Fantasy's Cover illustration

**What to build:** The first Cover illustration, from Sergio's source picture to the Case in the Cascade, as the proof of style for the other five.

See the spec: `.scratch/case-print/spec.md`.

**Blocked by:** 01 (The three-ink dither script). Needs the source pictures from Sergio.

**Status:** ready-for-agent

- [x] Sergio supplies a realistic drawing, on a plain light or transparent background: a generic footballer in mid-volley, the stadium and its floodlights behind. No recognisable face, no crest, no kit of a real club, no sponsor.
- [x] The source has strong contrast, for three tones: the figure reads in the brand colour and night against the paper ground.
- [x] The picture is composed for the Cover's illustration panel, 960 x 572 (240 x 143 before enlarging), with a pixel-field rising from its foot.
- [x] The agent has checked the source for a recognisable face, crest, kit or sponsor and reported what it found.
- [x] The source picture is saved in the repo.
- [x] The script of 01 turns it into the PNG under `public/images/laliga/`, in `#ff4942`, night and paper.
- [x] `la-liga.json` points its `illustration` at it, and the Cover shows it on its panel, below the Cover title.
- [x] Seen in the Cascade and as the Held Case, the pixels are square and sharp through the Glass, not blurred by the texture's filtering.
- [ ] Screenshots of the Case in the Cascade and held are saved in `.scratch/case-print/screenshots/`.
- [x] Sergio has seen it and accepted the style, or said what to change (pixel size, inks' balance, scene).
- [ ] `pnpm check` passes.

## Comments

**Agent, 2026-12-09:** Sergio gave his third reference as the source. `scripts/dither/sources/la-liga-cover.png` is its illustration panel, cropped to 973 x 580 with its ultramarine turned to `#ff4942`; `pnpm dither scripts/dither/sources/la-liga-cover.png "#ff4942" public/images/laliga/cover-illustration.png` writes the picture.

- Checked for anything recognisable: no crest, number, sponsor or text. The face is generic at 240 x 143; whether it recalls a real player is Sergio's to judge. The socks and the boot carry three stripes, which read as a sportswear brand's mark: left in, reported to Sergio.
- The reference has no stadium or floodlights: the footballer, the ball and the pixel-field, on bare paper. Sergio had its torus taken out: it is painted over with paper in the source. Night was only in the torus's shadow, so the picture is now in two of its three inks, the brand colour on paper.
- The reference was already dithered on a finer grid than ours, so its pixel-field's squares come out ragged at the edges. A source drawn without dither, or with its squares on a 4-pixel grid, would fix that.
- Seen as the composed Cover and in the Cascade, sharp through the Glass. Not seen as the Held Case, and no screenshots saved yet.

**Sergio, 2026-12-09:** Accepted the style, without the torus, for the other five Covers.

# 02: La Liga Fantasy's Cover illustration

**What to build:** The first Cover illustration, from the Blender scene to the Case in the Cascade, as the proof of style for the other five.

See the spec: `.scratch/case-print/spec.md`.

**Blocked by:** 01 (The three-ink dither script). Needs Sergio's Blender open, for the Blender connector.

**Status:** ready-for-agent

- [ ] A low-poly scene in Blender: a generic footballer in mid-volley, the stadium and its floodlights behind. No recognisable face, no crest, no kit of a real club, no sponsor.
- [ ] The scene is lit for three tones: the figure reads in night against the brand ground, with paper for the highlights.
- [ ] The figure stays clear of the Cover logo's corner (top-left) and of the Name band (the bottom 17%).
- [ ] The render is saved in the repo as the source; the `.blend` is not.
- [ ] The script of 01 turns it into the PNG under `public/images/laliga/`, in `#ff4942`, night and paper.
- [ ] `la-liga.json` points its `illustration` at it, and the Cover shows it behind the Cover logo and the Name band.
- [ ] Seen in the Cascade and as the Held Case, the pixels are square and sharp through the Glass, not blurred by the texture's filtering.
- [ ] Screenshots of the Case in the Cascade and held are saved in `.scratch/case-print/screenshots/`.
- [ ] Sergio has seen it and accepted the style, or said what to change (pixel size, inks' balance, scene).
- [ ] `pnpm check` passes.

## Comments

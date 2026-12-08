# 02: The Held Case's Disc carries its project's ideas on Pass Disc stickers

**What to build:** With a Case open, its Disc face shows one Disc sticker per idea of its project, all drawn from the Pass template, in the project's brand colours, at fixed places. This is the whole path from content to Disc face with the simplest template; placement by seed, the other templates and foil come after.

See the spec: `.scratch/disc-stickers/spec.md`. The Pass outline and layers are `inference_department` in `.scratch/disc-stickers/stickers-threejs.json`; the photo is `screenshots/pegatinas2.jpg`.

**Blocked by:** 01 (Each project's key ideas, listed in its Details card).

**Status:** ready-for-agent

- [x] The Pass template is our own drawing: header band, rule, globe and footer, with no emblem, logo or words from the photo.
- [x] Each Disc sticker carries one idea of the project, in the design system's type, and the words fit inside it at 24 characters.
- [x] The base is paper; the inks are the project's third-party brand colours and night. No tennis ball and no ultramarine.
- [x] The Disc stickers of one Disc are composed on a canvas into one set of textures over the Disc face. No image file is added to the page or the repo.
- [x] The textures of a project are composed the first time its Case becomes the Held Case and kept from then on. Holding another Case shows that project's Disc stickers.
- [x] A Disc sticker is opaque and satin, duller than the graphite round it, and the Sheen is not drawn over it.
- [x] Between the Disc stickers the Disc face, the Sheen, the Clear ring and the silver rim look as they do today.
- [ ] The Disc stickers look the same with physical glass and with the fallback.
- [x] The words can be read with the Case open beside the Details card, on desktop. On a phone the Disc carries no Disc stickers (decided 2026-12-09).
- [x] Composing the textures does not make the pick-up stutter.
- [x] Screenshots of two projects' open Cases are saved in `.scratch/disc-stickers/screenshots/`.
- [ ] `pnpm check` passes.

## Comments

**2026-12-08, implementation (branch `disc-stickers-pass`, stacked on `disc-stickers`):**
- Superseded on 2026-12-09: Sergio decided that on a narrow screen the Disc carries no Disc stickers. The scene neither composes nor lays them below 768 px. What follows is why. The words could not be read on a phone. With the Case open at 375 px the Disc is about 145 CSS px across, and the words come out about 5 px tall. On desktop (Disc about 330 px) they are about 10 px and can be read. The cause is the size of the open Case on a phone, not the Disc stickers: they already take up nearly the whole width of the graphite band. Fixing it means changing how the open Case is framed on a phone, or putting fewer, larger Disc stickers there.
- Not observed: the fallback glass. Only the Glass and the Clear ring swap material in the fallback, and the Disc face keeps its own, so the Disc stickers should look the same. Nobody has looked at it.
- Composing one Disc's image takes 3 to 7 ms and uploading it 2 to 3 ms, measured on a desktop with a GPU. Not measured on a phone.
- The Disc stickers sit at fixed places. Each is turned so its words read left to right. Placement from a seed, at any angle, is ticket 03.


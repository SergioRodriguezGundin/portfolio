# Disc stickers

Status: ready-for-agent

## Problem Statement

The **Disc** in an open **Held Case** is the same in every **Case** and says nothing of the project. Sergio wants each Disc to carry stickers, like the reference (`screenshots/reference-disc.webp`) and like five real stickers he photographed (`screenshots/pegatinas1.jpg` to `pegatinas3.jpg`): die-cut pieces stuck on by hand, each at its own angle, in the project's colours, with the key ideas of what the project was like to work on.

## Solution

The Disc itself stays the same in every Case: graphite, **Sheen**, **Clear ring**. What differs is the **Disc stickers** on its **Disc face**.

### How many, and how big

- A Disc has five Disc stickers at most: about three with words and two small ornaments without words.
- The ones with words are large: each takes up roughly the width of the graphite band between the Clear ring and the Disc's edge, so its words can be read with the Case open beside the **Details card**.
- A Disc is not crowded. Graphite and Sheen stay in view between the Disc stickers.

### Words

- Each Disc sticker with words carries one key idea of the project in one to four words, in English. Never a full sentence.
- The words come from a `discStickers` list in the project's content file: one to three entries, each of one to four words and 24 characters at most.
- Starting content:

| Project | `discStickers` |
|---|---|
| Fanship | Real-time game events · Custom game UI · Lead Engineer |
| Celonis | Code quality · International team · Customer centric |
| Dixper | Squad Lead · Tech startup · Payments & subscriptions |
| La Liga Fantasy | +200K users · Angular to Next.js · Worldwide audience |
| Bankinter | Design system · Agile team · New products |
| Dreamfit | First steps · Architecture design · Fullstack |

- The same ideas are listed as real text in the project's Details card, so they exist for screen readers and for a visitor who never opens the Case.

### Templates

A Disc sticker is drawn from a template: a die-cut outline, a fixed drawing and a place for the words. Only the words and the colours change from project to project. Any template can serve any project.

Five templates with words, taken from the outlines and layers in `stickers-threejs.json`, in this directory:

| Template | From | Outline and drawing |
|---|---|---|
| Portal | `come_to_the_open_side` | Lobed top, straight base. A door ajar with orbits and stars; words below. |
| Window | `open_source` | Lobed, around a window with a title bar and orbits; words inside the window. |
| Pass | `inference_department` | Upright rounded rectangle. A header band, a rule, a globe, a footer; words under the header. |
| Banner | `qwencito` | Wide, with bumps. A slanted brush band behind the words, sparks at its ends. |
| Flames | `burn_tokens_not_money` | Flame-shaped. Flames up the sides; words in the middle. Foil. |

Two or three ornament templates without words, small: a four-point star, a lightning bolt, an orbit with a dot.

The templates are our own drawings. They copy no one's logo, emblem or words: no Qwen knot, no Helmcode hexagon, none of the photographed phrases.

### Colours and type

- The project's **third-party brand colours** with paper and night, the same rule as its **Cover**. No tennis ball, no ultramarine.
- Where a template has a light base (Portal, Window, Pass, Banner) the base is paper and the ink is the brand colour and night. A project with one brand colour uses it for every ink the template draws in colour.
- Type is the design system's. No hand lettering.

### Vinyl and foil

- Vinyl Disc stickers (every template but Flames) are opaque and satin: duller than the glossy graphite round them. They cover the Sheen where they sit.
- A Flames Disc sticker is foil: silver, with an iridescent shine of its own that changes with the angle. That shine is not the Sheen and does not follow the Sheen's rules. Its ink (flames in the brand colour, words in night) dulls the shine where it is printed.
- A Disc has one foil Disc sticker at most: it has one if the placement picked Flames for one of its ideas, and none otherwise.

### Placement

- Which template each idea gets, which ornaments are added, and where and at what angle each Disc sticker sits are all worked out from a seed kept per project. The same seed always gives the same Disc: a Disc looks the same on every visit.
- A Disc sticker lies wholly on the Disc face. It never covers the Clear ring, never reaches over the silver rim or the Disc's edge, and never overlaps another Disc sticker.
- Each sits at its own angle, any angle: the words may read in any direction.
- No template is used twice on one Disc.

### Behaviour

- Disc stickers are print. They have no hover and no click of their own, and they move with the Disc as part of it.
- They are seen only where the Disc is: in the Held Case, open.
- On a narrow screen (below 768 px, where the scene takes its mobile settings) the Disc carries no Disc stickers. There the open Disc is about 145 px across and their words could not be read. The ideas are still listed in the Details card.

## Decisions

- New glossary term: **Disc sticker**. The **Disc**, **Disc face** and **Third-party brand colour** entries changed with it. "Sticker" on its own is avoided: there is also the **Role sticker**.
- ADR 0001 has a new consequence: Disc stickers are print of the same Case and follow the Cover's rule; a foil one's shine is reflected light, like the Sheen. No new ADR.
- All the Disc stickers of one Disc are composed into one set of textures laid over the Disc face (colour, plus masks for roughness and for foil), not separate meshes with thickness. The white edge of the vinyl is lost; at this size it would not be seen.
- The textures are composed in the browser, on a canvas, from the templates, the project's words and its brand colours, the first time that project's Case becomes the Held Case, and kept from then on. No image files are generated at build time or kept in the repo.
- The Sheen is added in the Disc face's material (`drawSheenOn` in `cascade-scene.ts`); the same material must leave it out under a Disc sticker. The interior is one set of meshes moved to whichever Case is held, so the Disc face takes the held project's textures when it is moved.
- The seed of each project is a setting, changed in the `?settings` panel and kept in `cascade-settings.ts` with the rest.
- Branch `disc-stickers` from `v2.0`; each ticket's PR goes into `v2.0`.

## Out of Scope

- Drawings made for one project only.
- More than one foil Disc sticker on a Disc, and foil on other templates.
- Disc stickers on the Glass, the Tray, the Cover or anywhere but the Disc face.
- Peeling, dragging or clicking a Disc sticker.
- A placement that changes from visit to visit.
- The Disc's underside.

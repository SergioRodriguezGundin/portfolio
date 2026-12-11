# A Case's print reads like a video game's

Status: ready-for-agent

## Problem Statement

No project has a **Cover illustration**, so every **Cover** is a flat fill in its project's third-party brand colour, and every **Back cover** is the same flat fill with the name on a band. Sergio wants each Case's print to look like a video game's and to say what its project is about: La Liga Fantasy is about football and its Cover should show it.

His two references (a dithered half-globe and a dithered poster with a pixel-field frame) are for the technique: square pixels and dither. Their ultramarine is not the colour to use.

His third reference (2026-12-09) is a whole Cover, made in the design system's own colours from the idea of a 90s football game's cover: a paper strip with the logo and a night corner carrying a genre sticker (which Sergio dropped: the corner stays plain night), a giant title on a flat colour, and below it a dithered footballer on a paper panel with a pixel-field at its foot. It sets the Cover's layout. Its colours are not the ones to use: each Cover takes its own project's.

For the other five he gave five whole Covers (2026-12-09), each drawn after a real game's cover in the design system's colours: Quake II for Fanship, SimCity for Celonis, Micro Machines V3 for Dixper, Monopoly for Bankinter and Knockout Kings 2000 for Dreamfit. They are kept in `.scratch/case-print/references/`. Each gives its Cover's scene; a band of it in the panel's shape, its colours turned to the project's, is the source of the Cover illustration.

## Solution

Each of the six Cases gets the Cover layout of the third reference, a Cover illustration and a Back cover laid out like the back of a real game. The Spines and the Disc stickers do not change. ADR 0001 holds as it is.

### The Cover's layout

From the top, on the 1000 x 1024 sheet:

- **Cover strip**: paper, 124 high, cut on the right by a night corner with a slanted edge. The **Cover logo** is at its left, printed in night whatever its own colours. The night corner is plain: nothing is printed on it.
- **Cover title**: the project's name in display type on the brand colour, as large as fits on one line or two.
- **Cover illustration**: on a paper panel 960 x 572, a margin of brand colour at each side, down to the foot of the Cover.
- The Cover title is night, or paper where paper has the higher contrast. Today that is Fanship alone.

The layout is drawn for the six Cases, with bare paper panels until each has its illustration.

### The Cover illustration

- A scene drawn realistically, as the footballer of the third reference is, in the manner of a video game genre that fits the project. It is not low-poly: the dither, the square pixel and the three inks are what make it the design system's. It may be drawn after a specific game's cover, taking its subject and composition, as Sergio's five references are. It is a new drawing in the design system's manner: it never reproduces that cover's artwork, its title, its logo or its characters.
- The figure is large in the panel and lit with strong contrast: at 240 x 143, small faces and busy backgrounds turn to noise.
- No recognisable person, club crest, team logo or existing game character. The only third-party mark on a Cover is its Cover logo.
- Three inks: paper as the ground, the project's third-party brand colour for the figure, night for its deepest shadows and the hard offset shadow. No ultramarine, no tennis-ball.
- Celonis (`#59fe4d`), Dixper (`#14f5bf`) and Dreamfit (`#84bd00`) are close to paper in lightness. On Celonis and Dixper, night carries the figure and the brand colour is its mid-tone. Dreamfit's boxer stands against night, so there the brand colour carries him. Bankinter's hat is night too, by choice: in orange it was pale.
- Dither: Atkinson, three tones.
- Pixel: drawn at 240 x 143 and enlarged x4 to the panel's 960 x 572, nearest-neighbour. To be adjusted after seeing the first one.
- A pixel-field rising from the foot of the panel, as in the reference, is part of the illustration itself.

The six scenes:

| Project | Genre | Scene |
|---|---|---|
| Fanship | first-person shooter | An armoured giant with a gun, seen from below |
| Celonis | city builder | A city of towers seen from above, a monorail curving through it |
| Dixper | tabletop racing | Toy racing cars with oversized wheels on a chequered floor |
| La Liga Fantasy | football simulator | A generic footballer in mid-volley, the stadium and its floodlights behind |
| Bankinter | property board game | A top hat, two dice and banknotes on a board of squares |
| Dreamfit | boxing | A boxer in his guard, the ring's ropes behind him |

### The Back cover

Laid out like the back of a real game, from top to bottom:

- **Tagline**: three to six words in display type, in English, in the voice of a game's back. A new field on the project. The agent proposes all six together and Sergio approves them.
- Two **Screenshots**: real screens of the project's product in square frames, in their own colours and not dithered. The back of the Case is where the product itself is seen. They are the one part of a Case's print outside its three inks. (Until 2026-12-10 the rule was the opposite: a dithered picture of another moment of the Cover's scene, never a real screen. Sergio changed it.)
- **Feature list**: the project's milestones.
- **Requirements strip**: the project's stack as system requirements, its icons in one ink (paper on night). An icon that cannot be tinted is reported, not left in its own colours silently.
- **Credits line**: employer, role and period.

The Back cover repeats part of the Details card. That is accepted: the Details card is where the visitor reads; the Back cover rewards turning the Held Case and may carry small type.

It is printed in full on narrow screens too.

### How the pictures are made

- Sergio supplies each source picture. For a Cover illustration, as he did the third reference: a realistic drawing of the scene on a plain light or transparent background. For a Screenshot: a real screen of the product. A realistic figure drawn like a real person is more easily taken for one: the agent checks each source for a recognisable face, crest, kit or sponsor before dithering it and reports what it finds. A real screen is printed as it is, so whatever it shows is shown: the agent reports any real person, crest, third-party mark or private data in a Screenshot, and Sergio decides.
- A script in the repo turns a Cover illustration's source picture into the dithered PNG. A Screenshot is not dithered: it is the screen cropped to a square, 320 a side or more. The pictures are static files under `public/images/<project>/`; nothing is dithered in the browser.
- The repo keeps the script and the Cover illustrations' source pictures, under `scripts/dither/sources/`. A Screenshot has no source apart from itself.

### Order

La Liga Fantasy first, Cover and Back cover, as the proof of style. The other five wait until Sergio accepts it.

## Out of scope

- The Spines: night with the name in paper, as today.
- The Disc and its Disc stickers.

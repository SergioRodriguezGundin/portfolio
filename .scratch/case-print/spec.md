# A Case's print reads like a video game's

Status: ready-for-agent

## Problem Statement

No project has a **Cover illustration**, so every **Cover** is a flat fill in its project's third-party brand colour, and every **Back cover** is the same flat fill with the name on a band. Sergio wants each Case's print to look like a video game's and to say what its project is about: La Liga Fantasy is about football and its Cover should show it.

His two references (a dithered half-globe and a dithered poster with a pixel-field frame) are for the technique: square pixels and dither. Their ultramarine is not the colour to use.

## Solution

Each of the six Cases gets a Cover illustration and a Back cover laid out like the back of a real game. The Spines and the Disc stickers do not change. ADR 0001 holds as it is.

### The Cover illustration

- A low-poly scene in the manner of a video game genre that fits the project. It takes a genre, never a specific game's cover, characters or look.
- No recognisable person, club crest, team logo or existing game character. The only third-party mark on a Cover is its Cover logo.
- Three inks: the project's third-party brand colour as the ground, night for shadows and figures, paper for highlights. No ultramarine, no tennis-ball.
- Celonis (`#59fe4d`) and Dixper (`#14f5bf`) are close to paper in lightness. On those two, night carries the figure and paper is kept to small highlights.
- Dither: Atkinson, three tones.
- Pixel: drawn at 250 x 256 and enlarged x4 to the Cover's 1000 x 1024, nearest-neighbour. To be adjusted after seeing the first one.
- The Cover's layout does not change: the Cover logo top-left and the Name band across the bottom, over the illustration. A pixel-field frame may be part of the illustration itself.

The six scenes:

| Project | Genre | Scene |
|---|---|---|
| Fanship | competitive shooter, e-sports | A player seen from behind, with a headset, facing an arena stage under spotlights |
| Celonis | logistics and network puzzle | An isometric map of nodes and routes: a mined process |
| Dixper | chaotic party game | A gamepad with lightning and objects flying out of it towards a live-stream screen |
| La Liga Fantasy | football simulator | A generic footballer in mid-volley, the stadium and its floodlights behind |
| Bankinter | tycoon, management | A bank front with columns and a vault door ajar |
| Dreamfit | fitness, arcade boxing | A giant dumbbell or kettlebell in the foreground, a gym floor behind |

### The Back cover

Laid out like the back of a real game, from top to bottom:

- **Tagline**: three to six words in display type, in English, in the voice of a game's back. A new field on the project. The agent proposes all six together and Sergio approves them.
- Two **Screenshots**: dithered pictures in square frames, each another moment of the same scene as the Cover illustration (for La Liga Fantasy: the pitch from above, the league table, the dressing room), in the same three inks. Never a real screen of the product.
- **Feature list**: the project's milestones.
- **Requirements strip**: the project's stack as system requirements, its icons in one ink (paper on night). An icon that cannot be tinted is reported, not left in its own colours silently.
- **Credits line**: employer, role and period.

The Back cover repeats part of the Details card. That is accepted: the Details card is where the visitor reads; the Back cover rewards turning the Held Case and may carry small type.

It is printed in full on narrow screens too.

### How the pictures are made

- Each source picture is a low-poly scene modelled and rendered in Blender, through the Blender connector in Sergio's open Blender.
- A script in the repo turns a render into the dithered PNG. The pictures are static files under `public/images/<project>/`; nothing is dithered in the browser.
- The repo keeps the script and the source renders. It does not keep the `.blend` files.

### Order

La Liga Fantasy first, Cover and Back cover, as the proof of style. The other five wait until Sergio accepts it.

## Out of scope

- The Spines: night with the name in paper, as today.
- The Disc and its Disc stickers.
- The Cover's layout, the Cover logo and the Name band.

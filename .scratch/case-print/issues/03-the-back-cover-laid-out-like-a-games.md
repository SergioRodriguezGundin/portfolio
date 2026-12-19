# 03: The Back cover, laid out like a game's

**What to build:** The Back cover's new layout, for every Case, with La Liga Fantasy's own Tagline and Screenshots as the first complete one.

See the spec: `.scratch/case-print/spec.md`.

**Blocked by:** 02 (La Liga Fantasy's Cover illustration).

**Status:** ready-for-agent

- [x] A project has a Tagline: a new field, three to six words, refused by the schema outside that.
- [x] Six Taglines in English, one per project, are proposed together in this ticket's comments. Sergio approves or rewrites them before they are in the content.
- [x] A project has up to two Screenshots: new optional fields.
- [x] The Back cover shows, top to bottom: the Tagline in display type, the two Screenshots in square frames, the Feature list (the milestones' titles), the Requirements strip (the stack) and the Credits line (employer, role, period).
- [x] The Requirements strip's icons are in one ink, paper on night. Any stack icon that cannot be tinted is listed in the comments.
- [x] Everything is in the brand colour, night and paper, and in the design system's type.
- [x] A project without Screenshots still has a whole Back cover: the layout closes up, with no empty frames.
- [x] The longest Feature list and the longest stack among the six projects fit without overlapping anything.
- [x] The Spines are as they were.
- [x] La Liga Fantasy has its two Screenshots: two real screens of its app, not dithered.
- [x] The Back cover is the same on a narrow screen.
- [x] Screenshots of La Liga Fantasy's Held Case turned to its back are saved in `.scratch/case-print/screenshots/`.
- [ ] `pnpm check` passes.

## Comments

**Agent, 2026-12-09:** The layout is in for the six Cases; what is left needs Sergio.

Taglines proposed, none in the content yet. Until a project has its Tagline, its name is set in the Tagline's place, so the field is optional in the schema for now: it becomes required once the six are in.

| Project | Tagline |
|---|---|
| Fanship | Every round, live. Every fan, in. |
| Celonis | Every process, running like clockwork. |
| Dixper | Your viewers take the wheel. |
| La Liga Fantasy | Pick your eleven. Rule the league. |
| Bankinter | Every product, one move away. |
| Dreamfit | Round one starts here. |

- La Liga Fantasy's two Screenshots are not made: they need two source pictures from Sergio, two other moments of its scene (the pitch from above, the league table, the dressing room), square, as for 02. Each is dithered with `pnpm dither <source> "#ff4942" public/images/laliga/screenshot-1.png --size 80x80` (80 x 80, enlarged x4 to the frame's 320) and listed in `la-liga.json` under `screenshots`.
- `screenshots/back-cover-la-liga-fantasy-layout-proof.png` shows the whole layout with the Tagline proposed above and the Cover illustration twice in the frames. It is a proof of the layout only: those are not Screenshots.
- `screenshots/back-cover-<project>.png` are the six sheets as they are today, and `held-back-la-liga-<desktop|mobile>.png` La Liga Fantasy's Held Case turned to its back, both without Tagline or Screenshots.
- The stack had icon names and no icons. The sixteen icons of the old site are back from the git history as `public/images/stack/<icon>.svg`, redrawn in one ink (`screenshots/stack-icons.png`): a mark on a coloured tile (HTML, CSS, JS, TypeScript, Electron, Thymeleaf) keeps the mark and drops the tile; Next.js and NgRx keep their shape with the mark knocked out; Vue keeps its outer band; Firebase's flame is one flat shape, its inner shades lost.
- No icon, so the Requirements strip prints the name instead: **Supabase** and **Spine**, both Fanship's. They need an icon file each.
- The Feature list is beside the Screenshots and takes the whole width when there are none. The Requirements strip is labelled "requires".
- The schema refusing a Tagline of two words was checked by hand with `astro build`; no test covers it.
- `pnpm check` is left to CI.
- Left as they are after the review, for Sergio to judge on the sheets: a Screenshot's frame is its picture with the hard offset shadow, with no border of its own; the Credits line is in the label style, lowercase, as in the Details card; the Back cover closes up sideways only, so a project with no stack would keep an empty band where its Requirements strip goes (none of the six has none).

**Sergio, 2026-12-10:** Approved the six Taglines as proposed.

**Agent, 2026-12-10:** The six are in the content and the field is required. The sheets and the Held Case in `screenshots/` are printed again with them. Still open: La Liga Fantasy's two Screenshots, and the icons of Supabase and Spine.
- Fanship's Tagline breaks as "Every round, / live. Every fan, in.": the line break is the one that sets the type largest, not the one between its two sentences. The other five break well.

**Agent, 2026-12-10:** Sergio asked for the break between sentences: a Tagline of two sentences now breaks between them, and Fanship's reads "Every round, live. / Every fan, in.".

**Sergio, 2026-12-10:** The rule is changed: a Screenshot is a real screen of the product, in its own colours and not dithered, so that the product is seen on the back. See the spec.

**Agent, 2026-12-10:** La Liga Fantasy has its two Screenshots, from two of the three store pictures of its app that Sergio gave: the line-up on the pitch (`screenshot-1.png`) and the bidding screen (`screenshot-2.png`). The third, the daily reward, is left out. A dithered trial of them at 80 x 80 was seen first and set aside.

- The Back cover now enlarges a Screenshot smoothly, where it kept a dithered one's pixels square.
- They show photographs of real players, two of their names and club crests, as the store's own pictures do: reported to Sergio, who asked for the real product.
- The store pictures are small: the squares cut from them are 222 and 166 a side, for a frame of 320, so they are soft on the sheet. Larger pictures would be sharp. Each is cut below the store's headline, to show the app alone.
- `screenshots/held-back-la-liga-desktop.png` is the Held Case turned to its back with them. `held-back-la-liga-mobile.png` and `back-cover-la-liga-fantasy.png` are older and still show the Back cover without Screenshots.
- Still open: the icons of Supabase and Spine. `pnpm check` is left to CI.

**Agent, 2026-12-10:** Supabase and Spine have their icons, from the logos Sergio gave, both in one ink: `public/images/stack/supabase.svg` is the bolt alone, its two shades one flat shape, and `spine.svg` is the whole wordmark, its orange vertebrae in the same ink as its letters. No stack name is printed in a Requirements strip any more. `screenshots/held-back-fanship.png` is shot again with them.

- Spine's is the only icon that is a wordmark, so it is wider than the others and its letters stand taller than a mark's. Its vertebrae alone would be a mark like the rest: Sergio's to choose.

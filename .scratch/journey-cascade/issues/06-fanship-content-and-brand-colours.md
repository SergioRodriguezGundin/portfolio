# 06: Fanship's real content and confirmed brand colours

**What to build:** A visitor reads about Fanship, Sergio's current project, in his own words and sees it on a Cover with its real logo and colour. The other five Covers use brand colours Sergio has confirmed, not the ones carried over from the old site.

See the spec: `.scratch/journey-cascade/spec.md` (Further Notes: inputs still needed, inferred facts).

**Blocked by:** 01 (Journey lists the six projects), and the information below from Sergio.

**Status:** ready-for-human

Needed from Sergio before this can start:

- Fanship: description, stack, milestones, logo file and brand colour.
- The brand colour for each of Celonis, Dixper, La Liga Fantasy, Bankinter and Dreamfit.
- Whether La Liga Fantasy was at Secture and Bankinter at Sopra Steria (inferred from the old content).
- Whether the Name band for La Liga reads "La Liga Fantasy" or "La Liga".

- [x] Fanship's entry has its real description, stack, milestones, logo and brand colour, and nothing in the content is still marked as a placeholder.
- [ ] Each of the six Covers uses its confirmed brand colour. (Five are confirmed; Fanship's is still to be confirmed, see the comments.)
- [x] Each project's employer and Name band text match what Sergio confirmed.
- [x] The tests that assert on project text are updated to the real content.
- [x] `pnpm check` passes.

## Comments

**2026-11-30, Sergio.** Gave Fanship's description, stack and milestones in Spanish, and its logo as a 431px image (white on black). Confirmed the five other brand colours as they are, Secture for La Liga Fantasy and Sopra Steria for Bankinter, and "La Liga Fantasy" for the Name band.

**2026-11-30, agent.** Implemented on `journey-cascade/06-fanship-content`. `pnpm check` passes.

Decisions made along the way, for Sergio to check:

- Fanship's text is written in English from Sergio's Spanish, like the rest of the content. The wording is the agent's. His text is in the past tense while the period reads "2025 - Present"; whether Fanship is still running was not asked.
- He named one milestone, the real-time Counter-Strike events that replace the game's UI. Missions, levels and collecting players are in the description, as what the app lets a fan do.
- **Still open:** Sergio gave no brand colour for Fanship. It is `#f4f4f4`, the white its logo is drawn in, so the Cover is white with the white logo in its night box. The black of the image he sent would make the logo box and the Name band disappear into the Cover.
- The logo was a bitmap. `fanship-logo.svg` is redrawn from it by hand as two shapes with slightly rounded corners, and compared with the original by eye. Replace it if a vector original exists.
- The stack reads Electron, Angular 21, Supabase, Spine (Spine is how he said the UI's assets were made). Fanship has no website address in the content.
- The five other projects keep their colours and logo files unchanged; the four logos ported in ticket 01 are drawn in those confirmed colours. The `placeholders` field is gone from the content and its schema, since nothing stands in any more.

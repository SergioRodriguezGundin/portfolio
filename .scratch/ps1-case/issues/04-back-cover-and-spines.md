# 04: Back cover and Spines

**What to build:** Every Case carries a provisional Back cover and two Spines: the project's brand colour and its name. The final Back cover design is out of scope.

See the spec: `.scratch/ps1-case/spec.md` and the glossary (Back cover, Spine).

**Blocked by:** 02 (The Cascade draws the modelled Case).

**Status:** ready-for-human

- [x] The Back cover and both Spines are composed per project as one sheet, the same way the Cover is composed.
- [x] The name on each Spine reads top to bottom, seen from outside the Case.
- [x] The Back cover reads the right way round when the Case is seen from behind.
- [x] The type is the design system's and the colours follow ADR 0001.
- [x] `pnpm check` passes.

## Comments

**2026-12-01, agent.** Built on `ps1-case`, on top of the uncommitted work of tickets 02 and 03. Not committed yet.

- `src/scripts/back-cover.ts` composes one sheet per project, 1384 x 1024 px for the model's 165.6 x 122.6 mm: the right Spine, the Back cover and the left Spine side by side, as seen from behind the Case. The model's `contraportada` UVs already cover that strip, so the GLB is unchanged. Journey composes the sheets only when the Cascade is going to be built; the list never shows them.
- Provisional design: the Back cover is a flat fill in the project's first brand colour with the name on a night band across the bottom, the size of the Cover's Name band. Each Spine is night with the name in paper, starting at the top and reading top to bottom.
- Type and colours: the display typeface with the headline tracking, night and paper read from the design system's variables, and the brand colour only on the Back cover. ADR 0001 now says that the Back cover and the Spines follow the Cover's rule; the glossary's Third-party brand colour says the same.
- `tests/e2e/back-cover.spec.ts` reads the composed sheet: the colours of each panel, the way the name is turned on each Spine and on the Back cover (off a capital L), and that each Spine starts its name at the top.
- Seen in the browser at 1280 x 800 with the Cases turned by hand, since the settings panel only yaws to 80 degrees: from behind, every Back cover reads the right way round; from each side, all six Spines read top to bottom. Screenshots from the day before: `screenshots/09-back-cover.png`, `10-right-spine.png`, `11-left-spine.png`. Not looked at on mobile; the sheet is the same image there.
- Which way a real Spine reads is still the spec's guess: no photo of one was available.

Also changed, outside this ticket: the two "copy values" tests of the settings panel failed now and then, because the button's answer lasts a second and a half and a page busy drawing the glass could let it go by unseen. They now note every label the button takes. Only the tests changed.

`pnpm check`: types pass, 108 Playwright tests pass, on the configured port 4322.

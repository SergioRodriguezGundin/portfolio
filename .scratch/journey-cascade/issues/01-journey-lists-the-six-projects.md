# 01: Journey lists the six projects

**What to build:** A visitor who reaches Journey reads Sergio's six projects as a list, most recent first: Fanship, Celonis, Dixper, La Liga Fantasy, Bankinter, Dreamfit. Each entry shows its Cover flat (a fill in the project's brand colour as the Cover illustration placeholder, the Cover logo in the top-left corner and the Name band across the bottom with the project's name, both drawn over the illustration) beside the project's name, employer, role, period, description, stack and milestones. The section sits on paper. This list is also what visitors without 3D will keep seeing once the Cascade exists.

See the spec: `.scratch/journey-cascade/spec.md` (Modules: Project content, Cover, Journey section).

**Blocked by:** None (can start immediately).

**Status:** ready-for-human

- [x] Work is on a branch cut from `v2.0`, and it carries the glossary changes, ADR 0001 and the `.scratch/journey-cascade/` directory, which are uncommitted on the prototype branch's working tree.
- [x] The projects content is the one source for Journey: each project has its employer, role, period, at least one third-party brand colour and an optional Cover illustration. The separate collection of roles, the old colour token and the background photo field are gone.
- [x] Fanship exists as a project with Dixper as employer. Its description, stack, milestones, logo and brand colour are placeholders, marked as such in the content (ticket 06 replaces them).
- [x] Journey shows six entries in order, each with the project's name as a heading, and its employer, role and period.
- [x] Fanship and Dixper are separate entries with the same employer.
- [x] One module composes a Cover from illustration, logo and name into a single image. With no illustration it uses the flat brand-colour fill. The Name band's text is in Audiowide.
- [x] The five existing logos appear on their Covers in their own colours. No console maker's trademark appears anywhere.
- [x] Third-party brand colours appear only on Covers and in logos. All other text sits on approved text pairs.
- [x] Playwright tests cover the six entries, their order and their text, on the desktop and mobile projects. The existing section tests still pass.
- [x] `pnpm check` passes.

## Comments

**Implemented on `journey-cascade/01-project-list` (cut from `v2.0`).** Left for Sergio to review by eye; notes for ticket 06 and for review:

- Only Dixper had a logo file with its own colour. The other four existed on the old site (branch `main`) as single-colour vector components tinted with a theme colour. They are ported to `public/images/<project>/<project>-logo.svg` with the project's placeholder brand colour as `fill`, and marked `"logo"` in each project's `placeholders`. Confirming a brand colour in ticket 06 means editing the SVG's `fill` as well as the JSON.
- The Cover logo sits in a night box, inset 5% from the top-left corner (as in the prototype), so a brand-coloured logo reads on a brand-coloured fill.
- Fanship's description is visible placeholder copy, its stack and milestones are empty, and its logo is a drawn stand-in.
- The existing anchor test asserted that 90% of Journey fits in the viewport, which a section taller than a screen cannot meet. It now asserts that Journey starts at the top of the screen and fills it.
- Schema: `company` became `employer`, `url` is optional (Fanship has none yet), the redundant `id` is gone, and `placeholders` lists the fields that stand in. The old background photos in `public/images/` are no longer referenced and were left in place.
- Not tested automatically: that the Name band is actually drawn in Audiowide (the test checks the font is loaded and that paper text is on the band).

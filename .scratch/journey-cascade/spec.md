# Journey as a Cascade of Cases

Status: ready-for-agent

## Problem Statement

The **Journey** section of the portfolio is an empty block of colour. A visitor who scrolls past **Intro** and **About** learns nothing about where Sergio has worked or what he built there. The content exists in the repo (five projects, six roles) but nothing shows it, and his current project, Fanship, is not in the content at all.

Sergio also wants this section to be the memorable one: the part of the portfolio that shows his taste for old games, not another grid of cards.

## Solution

Journey shows one **Case** per project: a 3D game case in the style of the 90s, with a black plastic strip down the left and clear glass over the front. Behind the glass is the project's **Cover**, laid out like a real game cover: a dithered **Cover illustration** in the project's brand colours, the **Cover logo** in the top-left corner, and a **Name band** across the bottom with the project's name.

The six Cases stand in a **Cascade**, a row receding into depth, most recent project at the front. The section stays pinned while the visitor scrolls, and each scroll step brings the next Case to the front. The **Active Case**'s project is described in plain text on a card beside the Cascade: its name, employer, role, period, description, stack and milestones.

A visitor who prefers reduced motion, or whose browser cannot draw 3D, reads the same six projects as a list with each Cover shown flat.

## User Stories

1. As a visitor, I want Journey to show the projects Sergio has worked on, so that I can see his experience without leaving the page.
2. As a visitor, I want each project shown as a game Case, so that the section feels like browsing a shelf of old games.
3. As a visitor, I want the most recent project at the front when I arrive, so that I see what he is doing now first.
4. As a visitor, I want the Cases in order from most recent to oldest, so that I can read his path backwards in time.
5. As a visitor, I want to see six Cases (Fanship, Celonis, Dixper, La Liga Fantasy, Bankinter, Dreamfit), so that no project is missing.
6. As a visitor, I want each Case to look like a real case, with a black plastic strip on the left and glass over the front, so that I recognise the object at a glance.
7. As a visitor, I want the glass to catch reflections that move as the Case moves, so that it reads as glass.
8. As a visitor, I want each Cover to carry its project's own colours, so that I can tell the Cases apart.
9. As a visitor, I want every Cover to follow the same layout (logo top-left, name across the bottom), so that the six read as one collection.
10. As a visitor, I want the Cover logo and the Name band always on top of the Cover illustration, so that I can read them whatever the illustration is.
11. As a visitor, I want the Name band to show the project's name in the portfolio's display typeface, so that each Case is named.
12. As a visitor, I want Fanship and Dixper to be two Cases with two names, so that I can see they are different projects at the same employer.
13. As a visitor, I want the section to stay on screen while I scroll through the Cases, so that I do not scroll past them by accident.
14. As a visitor, I want each scroll step to bring the next Case to the front, so that the mouse wheel or trackpad is enough to see them all.
15. As a visitor, I want the page to carry on scrolling after the last Case, so that the section never traps me.
16. As a visitor, I want scrolling back up to step through the Cases in reverse, so that the section behaves the same in both directions.
17. As a visitor, I want the Case I have passed to leave the view, so that the Active Case is never hidden behind another.
18. As a visitor, I want to drag sideways on the Cascade to move one Case forward or back, so that I can browse by hand.
19. As a visitor, I want to click a Case further back to bring it to the front, so that I can jump straight to a project.
20. As a keyboard user, I want the arrow keys to move one Case forward or back while the section is pinned, so that I can browse without a mouse.
21. As a keyboard user, I want the arrow keys to scroll the page as usual at the first and last Case, so that I can leave the section.
22. As a keyboard user typing in a field, I want the arrow keys left alone, so that the Cascade does not steal them.
23. As a touch user, I want a vertical swipe to scroll the page as usual, so that the Cascade does not block scrolling.
24. As a visitor, I want the Cascade to tilt slightly as I move the cursor, so that the Cases feel like objects in space.
25. As a visitor, I want the Cases to float gently, so that the scene does not look frozen.
26. As a visitor, I want the Active Case's project described in text beside the Cascade, so that I can read about it properly.
27. As a visitor, I want that text to give the project's name, employer, role and period, so that I know where and when it was.
28. As a visitor, I want that text to give the project's description, stack and milestones, so that I know what he did there.
29. As a visitor, I want the text to change when the Active Case changes, so that it always describes the Case at the front.
30. As a visitor, I want to see how far through the Cases I am (for example "02 / 06"), so that I know how many are left.
31. As a visitor, I want the text on its own card with the design system's hard shadow, so that it stays readable beside the 3D scene.
32. As a mobile visitor, I want the Cascade framed for a narrow screen, so that the Cases are not cropped or tiny.
33. As a mobile visitor, I want the text below the Cascade in a compact form, so that both fit on one screen.
34. As a visitor who prefers reduced motion, I want the six projects as a plain list with each Cover shown flat, so that nothing moves and nothing is lost.
35. As a visitor whose browser cannot draw 3D, I want the same list, so that the section still works.
36. As a visitor with a slow connection, I want the text of the six projects available before the 3D scene loads, so that I am not looking at an empty section.
37. As a screen reader user, I want all six projects readable as ordinary headings and text, so that the 3D scene is not a barrier.
38. As a screen reader user, I want the 3D scene itself hidden from me, so that I am not told about a meaningless canvas.
39. As a visitor, I want the Covers to show a clean placeholder until the real illustrations exist, so that the section does not look broken in the meantime.
40. As a visitor, I want the colours of other companies to stay on their own Covers and logos, so that the rest of the page keeps the portfolio's own look.
41. As a visitor, I want the scene to stop working when it is off screen, so that the page stays smooth and my battery lasts.
42. As a visitor following a link to `#journey`, I want to land on the section with the first Case at the front, so that anchors keep working.
43. As Sergio, I want every camera, Case, cascade and parallax value in one set of settings per screen size, so that I can retune the scene without touching its code.
44. As Sergio, I want a settings panel while developing that changes those values live and copies them out, so that I can tune the scene by eye.
45. As Sergio, I want that panel never shipped to visitors, so that the published page stays clean.
46. As Sergio, I want to add a Cover illustration later by adding one image to a project's content, so that finishing the Covers needs no code change.
47. As Sergio, I want Fanship in the content with its own entry, so that my current project is on the page.
48. As Sergio, I want each project's employer, role and period kept with the project, so that a Case has everything it needs in one place.
49. As Sergio, I want no trademarks of console makers on the Cases or Covers, so that the section borrows a format, not someone's brand.

## Implementation Decisions

### What the prototype settled

The prototype is kept as a primary source on the branch `prototype/journey-cascade` (commit `71a926d`). The user chose its variant C. The code there is throwaway and is rewritten, not promoted.

- **Colour field:** Journey sits on paper.
- **Materials ("sheen"):** matte black plastic; glass that draws only its reflections, added on top of the Cover behind it, with no transmission or refraction; the Cover itself unlit, so its colours are exact. The reflections come from a generated studio environment of thin slanted light bars, so flat glass shows bars that move as the Case moves.
- **Layout:** the Cascade runs off to the left; the details card sits on the right, vertically centred, paper with night text and the hard shadow. On narrow screens the card sits at the bottom of the screen.
- **Case proportions:** 142 × 125 × 10 mm, with the hinge strip about a tenth of the width and fine grip ridges down it.
- **Scene settings**, as copied from the prototype's settings panel. These are the starting values of the real feature:

```ts
// Units: positions in scene units (a Case is 1.42 wide before `size`), angles in degrees.
desktop: {
  camera:   { posX: 0.45,  posY: 0.1,   dolly: 3.25, fov: 50 },
  case:     { yaw: 37,     roll: 1,     size: 1.15 },
  cascade:  { right: -0.8, rise: 0.06,  depth: 0.95 },   // step from one Case to the next
  parallax: { pushX: 6.9,  pushY: 4,    float: 0.01 },
},
mobile: {   // viewport narrower than 768px
  camera:   { posX: -0.25, posY: -0.55, dolly: 3.9,  fov: 56 },
  case:     { yaw: 26,     roll: 4,     size: 1.34 },
  cascade:  { right: -0.35, rise: 0.3,  depth: 1 },
  parallax: { pushX: 2,    pushY: 2,    float: 0.01 },
},
```

- **Navigation model:** the page's scroll position is the single source of truth for which Case is active. The section is one screen tall plus one scroll step (70% of the viewport height) per further Case, and its stage is sticky. Drag, arrow keys and clicks all work by scrolling the page to the step of the Case they want. Nothing else stores the Active Case.

### Modules

- **Project content.** The projects collection becomes the one source for Journey. Each project gains its employer, role, period, one or more third-party brand colours, and an optional Cover illustration. Fanship is added. The order is most recent first. The separate journey collection of roles is retired, since every role it lists is now carried by a project and nothing else reads it. The old per-project colour token and background photo fields go with it.
- **Cover.** One module composes a Cover from three parts (Cover illustration, Cover logo, project name) into a single image, in the fixed layout: illustration filling the Cover, logo in a box in the top-left corner, Name band across the full width of the bottom with the name in Audiowide. The logo and band are always drawn over the illustration. With no illustration, the Cover is a flat fill in the project's brand colour. The same composed Cover is used behind the glass in 3D and flat in the list, so the two can never disagree.
- **Cascade scene.** One module owns everything 3D: it is given a stage element, the composed Covers and a settings object, and it exposes only "show this progress through the Cascade", "which Case is under this point", and "dispose". It knows nothing about scrolling, content or the details card. It renders only while the section is on screen and caps the pixel ratio at 2.
- **Journey section.** The section's markup is the six projects as ordinary HTML: a list of articles, each with its flat Cover, name as a heading, employer, role, period, description, stack and milestones. This is what ships to every visitor and what the list fallback shows. When the browser can draw 3D and the visitor has not asked for reduced motion, the section upgrades itself: it becomes the pinned Cascade, the flat Covers give way to the canvas, and the articles become the details card showing the Active Case's article. All six articles stay in the accessibility tree; the canvas is hidden from assistive technology.
- **Scene settings.** One object holds the desktop and mobile values above. The Cascade scene reads every tunable number from it and has no others of its own. This is what makes visitor-facing presets possible later.
- **Settings panel.** A development-only tool over the section: sliders for every scene setting, a reset, and "copy values". It is not rendered in production builds.

### Behaviour details

- The Active Case is the one whose scroll step is nearest the current scroll position. The section marks the active article so that styling and tests can find it.
- Arrow keys act only while the stage is pinned, never when focus is in a form field, and do nothing at the first and last Case so the page scrolls on.
- A horizontal drag of more than about 50px moves one Case; a shorter press is a click, and a click on a Case brings it to the front. Vertical touch movement always scrolls the page.
- Moves triggered by keys, drags and clicks scroll smoothly.
- A Case that has been passed slides out past the camera on the side the Cascade runs to, and is hidden once clear.
- Cursor tilt and the float are the only ambient motion.
- The viewport is "mobile" below 768px wide; crossing that width while the page is open switches the settings.
- Covers are drawn with the page's fonts, so composing them waits for the fonts to load.
- The 3D library is already a dependency (the portrait in Intro uses it). The scene's code loads only when the section is going to upgrade.
- Third-party brand colours appear only on that project's Cover and in its logo. The details card and everything else in the section use palette colours on approved text pairs.

## Testing Decisions

A good test here checks what a visitor can perceive or do, through the page: which projects are present, which one is active, what the text says, where the page has scrolled to. It does not reach into the scene's objects, camera values or materials, and it does not compare screenshots of the 3D render.

**One seam: the home page in a browser, through the existing Playwright suite** (the same seam the Intro and section tests use, run on the existing desktop and mobile projects). No new seam is needed, because the scroll position and the HTML articles carry all of the feature's observable state.

What is tested at that seam:

- Journey lists six projects, in order, each with its name as a heading and its employer, role and period.
- Fanship and Dixper are separate entries with the same employer.
- On arrival the first project is the active one; scrolling one step makes the second active; scrolling to the end makes the last active; scrolling further leaves the section.
- Arrow keys move the active project while the section is pinned, and scroll the page at either end.
- The progress counter matches the active project.
- With reduced motion emulated, the section is not pinned, there is no 3D canvas, and all six projects are visible as a list with their Covers.
- With 3D drawing made unavailable (the canvas context stubbed out before the page loads), the same list is shown.
- The 3D canvas is hidden from assistive technology and every project's text is in the accessibility tree whichever project is active.
- The settings panel is absent from the page as tested.
- The existing section tests keep passing: Journey is still a region with its anchor, still at least one screen tall, and `#journey` still scrolls it into view.

Prior art: the Intro tests, which read the dot field's canvas and assert on roles and visible text, and the section tests for anchors and heights.

Not tested automatically: how the glass, plastic and reflections look, and the feel of the camera values. Those were judged by eye in the prototype and are checked by eye again in review.

## Out of Scope

- The final Cover illustrations. Covers ship with the flat brand-colour placeholder until they exist.
- Clicking the Active Case to open it and show a disc and booklet. Opening the Case was built later, in `.scratch/held-case/` and `.scratch/disc/`.
- Preset camera settings a visitor can choose between.
- The About section.
- A dark theme for the section.
- Any change to Intro or the Connect bubble.

## Further Notes

- Vocabulary is in `GLOSSARY.md` (Case, Active Case, Cover, Cover illustration, Cover logo, Name band, Cascade). The exception to the design system's 3D and colour rules is recorded in `docs/adr/0001-realistic-cases-and-brand-coloured-covers.md`.
- **Inputs still needed from Sergio:** Fanship's description, stack, milestones, logo and brand colour; and a confirmed brand colour for each of the other five projects. The prototype used colours taken from the old site's tokens and a guess for Fanship. Until they arrive, placeholder values stand in and are marked as such in the content.
- **Inferred, not yet confirmed by Sergio:** La Liga Fantasy was at Secture and Bankinter at Sopra Steria (read from the old content's colour tokens); the Name band for La Liga reads "La Liga Fantasy", the project's title in the content.
- **Carried over from the prototype without a decision:** on narrow screens the prototype's details card hides the stack and milestones to fit one screen. They must at least stay available to assistive technology; whether sighted mobile visitors should be able to reach them is open.
- The project content also holds each project's website address. Whether the details card links to it was not discussed.
- Logos for Celonis, Dixper, La Liga, Bankinter and Dreamfit already exist among the site's images. The old site showed them in a single colour; on a Cover they keep their own colours.
- Work for this spec branches from `v2.0`, not from the prototype branch. The glossary changes, the ADR and this directory are currently uncommitted changes sitting on the prototype branch's working tree and need to land on `v2.0` with the first ticket.

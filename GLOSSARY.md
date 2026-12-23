# Sergio Portfolio

The personal portfolio of Sergio Rodríguez Gundín: who he is, where he has worked and what he has built.

## Visual language

**Design system**:
The source of truth for the portfolio's look and voice (palette, type, spacing, components), kept in `docs/design-system/`.
_Avoid_: theme, style guide, UI kit

**Palette colour**:
One of the four design system colours (paper, night, tennis-ball, ultramarine) or their two tints.
_Avoid_: base colour, primary/secondary (as colour names)

**Third-party brand colour**:
A colour that belongs to someone else's identity: a client or employer (Celonis, Dixper, Fanship, LaLiga, Bankinter, Dreamfit…) or a technology (Angular, React, AWS…). It appears only inside that party's own logo or icon, or on the print of that party's own Case (its Cover, Back cover and Spines) and on that Case's Disc stickers, and is not a palette colour.
_Avoid_: project brand colour, company colour, theme colour

## Page structure

**Section**:
A full-screen part of the page that shows one part of the portfolio (who he is, what he has done) and comes into view as the visitor scrolls.
_Avoid_: block, panel, slide, bento

**Stage**:
The centred region of the screen, never wider than twice its height, inside which every section lays out its content. On a screen wider than that the Grid and the Ribbon still cover the whole screen, and the Cascade runs on past the Stage's edges; on any other screen the Stage is the whole screen. On a screen larger than a full-HD browser window, everything on the page, the Grid's squares included, is drawn larger in proportion, so the Stage always shows the same composition.
_Avoid_: frame, container, safe area, letterbox, viewport

**Passage**:
The stretch of scroll between two sections, in which the one being left grows towards the visitor and fades away while the next one arrives from the back.
_Avoid_: transition, parallax, zoom

**Grid**:
The fixed grid of squares that covers the whole screen behind every section and stays in place while the sections pass. Its squares never move: they only change size and colour, for the Ribbon passing through them and for the pointer near them.
_Avoid_: dot field, background, pattern, mesh

**Ribbon**:
The band that waves through the Grid on the diagonal, from the bottom-left corner of the screen to the top-right. It is widest towards those two corners; it narrows, widens and at times splits in two. Across its width it runs from night at its edges, where the squares shrink away, through ultramarine to tennis-ball at its core.
_Avoid_: Planet, wave, background

**Pointer halo**:
The soft patch of larger squares, in ultramarine and tennis-ball, that follows the pointer across the Grid on every section and dies away behind it. Over the Ribbon it adds to it. It keeps out of every Quiet zone. There is none on screens without a pointer.
_Avoid_: cursor effect, hover effect, glow, trail

**Quiet zone**:
A part of the screen that the Pointer halo keeps out of, for as long as what it protects is on screen. The halo shrinks as the pointer nears it and is gone by the time the pointer reaches its edge; it grows back as the pointer moves away. Nothing else the pointer does changes there. The Index is one, wherever it stands.
_Avoid_: safe area, safe zone, dead zone, exclusion zone, mask

**Ribbon silhouette**:
The shape on the screen that the Ribbon never leaves, however it moves. It stretches to the proportions of each screen, not of the Stage.
_Avoid_: mask, bounds, path

**Loading screen**:
The screen that covers the whole page from the moment it opens until everything the page needs has arrived, showing how much of it has, as a percentage. A stream of the Grid's squares crosses it from left to right with the percentage riding its head, and it leaves wiped away in the same direction. It is not a section: once it leaves, Intro makes its entrance and the loading screen does not come back.
_Avoid_: loader, splash, preloader

**Intro**:
The first section: who he is.

**Name heading**:
The heading of Intro: the greeting "Hi! I'm", then his name, "Sergio Rodríguez Gundín", with a Pixel smile after it, in tennis-ball with the design system's hard shadow. On a wide screen the greeting has a line of its own; on a narrow one the heading is two lines, "Hi! I'm Sergio" and "Rodríguez Gundín", so it clears the Role word.
_Avoid_: logo, title

**Pixel smile**:
The small smiling face drawn in squares on a five-by-five grid: two eyes and a smile, always the same shape; its colour is the place's own. It stands at the end of the Name heading and between the repetitions of the phrase in the Connect ring.
_Avoid_: smiley, emoji, icon, face (on its own)

**Portrait**:
The low-poly picture of Sergio in Intro.
_Avoid_: avatar, photo, hero image

**Portrait trail**:
The trail of square dots in palette colours that the pointer leaves on the Portrait and that fades away on its own.
_Avoid_: hover effect, cursor, pixelation

**Role word**:
The giant word, "Software", behind the portrait in Intro.
_Avoid_: title, tagline

**Role sticker**:
The word "Engineer" beside the portrait in Intro, on a tilted ultramarine block. With the Role word it reads "Software Engineer".
_Avoid_: badge, tag, highlight

**Connect ring**:
The ring of text, "Feel free to contact me", that turns without stopping around an empty circle at the bottom right of the Stage, over every section. A Pixel smile stands between one repetition of the phrase and the next. A click inside it opens his LinkedIn. It wipes in once the Loading screen has left. On a narrow screen it steps aside while Journey is on screen, where the Details card takes the foot of the screen.
_Avoid_: CTA, floating button, contact button, badge

**Connect bubble**:
The disc, "Let's go!", that fills the Connect ring. It appears when the pointer comes near the ring, trails after the pointer, sits centred in the ring while the pointer is inside it, and fades away as the pointer leaves. On a screen without a pointer it is always in the ring.
_Avoid_: cursor, follower, tooltip

**About**:
The last section: more about him.

**Journey**:
The section after Intro, with where he has worked and what he has built there, roles and projects together. It shows one Case per project, arranged in the Cascade, and names them all in the Index. It is two screens long: the Cascade first, and after the Approach the Held Case with its Details card.
_Avoid_: work, career, projects (as the section's name)

## Journey

**Case**:
A 3D game case that stands for one project in Journey: clear glass over the front, with black plastic down its left and, behind the glass, the rim of its Tray framing the Cover.
_Avoid_: card, slide, jewel case, box

**Glass**:
The clear plastic of a Case: its lid, over the Cover, and its back shell, over the Back cover and the Spines. It has no colour of its own, and what is printed behind it is seen as sharp as it is printed.
_Avoid_: carcasa transparente, crystal, clear case

**Tray**:
The black plastic piece inside a Case that holds the Disc. Its rim reaches the glass and is seen through it as a black frame around the Cover.
_Avoid_: carcasa, shell, frame, insert

**Active Case**:
The Case at the front of the Cascade: the one whose entry is filled in the Index, whose name is the Backdrop name, and the only one with the Float. The visitor chooses it, in the Index, on the Cascade or with the arrow keys; scrolling the page does not change it.
_Avoid_: selected card, current slide, selected Case

**Held Case**:
The Active Case once the Approach has brought it out of the Cascade, to turn and open. A click on it opens it, and a click anywhere closes it again; a drag turns it. There is at most one. Choosing another entry of the Index while a Case is held relieves it: it leaves by the left and the new one arrives from the right, already held.
_Avoid_: selected Case, focused Case, zoomed Case, picked-up Case

**Float**:
The slow, endless movement of the Active Case, as if it hung in the air: it rises and sinks, leans a little to one side and the other, nods a little towards the visitor and away, and grows and shrinks by almost nothing, all in one cycle that repeats without a seam. The leaning and the nodding are as the visitor sees them, the same in the Cascade and held. It moves the Case around the way it stands, however the visitor has left it turned, and never changes its shape. It is one movement that stays with the Active Case in the Cascade, through the Approach and as the Held Case; it passes gradually from one Case to the next when the Active Case changes. It comes to a stop while the Held Case opens, stays still while it is open, and returns as it closes.
_Avoid_: bob, hover, idle animation, levitation, wobble

**Float shadow**:
The soft, blurred patch of night under the foot of the Case with the Float, in front of the Backdrop name: smaller and fainter as the Case rises, wider and darker as it sinks. It belongs to the Case, not to a place: it travels under it through the Approach, is as strong as that Case's Float, so it fades away as the Held Case opens and with a Case that is relieved, and narrows as the Held Case is turned edge-on. It is never drawn over the Details card: on a narrow screen with no room between the Held Case's foot and the card, there is none. It is the one soft shadow in the portfolio; every other shadow is the design system's hard one.
_Avoid_: drop shadow, contact shadow, shadow (on its own), glow

**Approach**:
The stretch of scroll inside Journey in which the Active Case alone travels out of the Cascade, down and towards the visitor, to become the Held Case, while the Backdrop name and the other Cases leave with the page. It follows the scroll exactly and scrolling back undoes it. A click on the Active Case scrolls through it.
_Avoid_: pick up, put back, transition, zoom, travel

**Index**:
The list of the six projects by name, one entry per Case, most recent first, that stays in place through the whole of Journey. The Active Case's entry is filled and the others are in outline; a click on an entry makes its Case the Active Case. The Active Case's entry is unfolded, showing its period and Role line, and so is an entry while the pointer is over it. On a wide screen it is a column at the left; on a narrow one, a row across the top that slides sideways, with the Active Case's period and Role line under the row instead, which fade away during the Approach.
_Avoid_: menu, nav, list (on its own), tabs, company list

**Role line**:
The line of ten words at most that says what he was in a project and for whom, shown under the project's period: in the Index on a wide screen, under the Index's row on a narrow one.
_Avoid_: summary, subtitle, description

**Backdrop name**:
The Active Case's project name in display type, in night, standing behind the Active Case and in front of the Grid, at the Case's foot: the Case covers the upper part of its letters and the rest shows below it. Every letter is strongest at its top, never at full strength, and fades to nothing at its foot. It is the same size for every project. It changes with the Active Case: the old name goes at once and the new one wipes in letter by letter, from its first letter to its last. It leaves with the page during the Approach, and comes back with it whole.
_Avoid_: Name heading, Cover title, watermark, glow, ghost text

**Details card**:
The block of text beside the Held Case that describes its project: its name, employer, role, period and what was done there. It is there only once the Approach has ended. On a wide screen it is at the right; on a narrow one it takes the lower half of the screen, under the Held Case, and leaves out the stack and the milestones.
_Avoid_: card (on its own), panel, experience card, drawer, bottom sheet, folded, unfolded

**Disc**:
The thin graphite disc with a silver edge that sits inside a Case and is seen when the Case is open. The Disc itself is the same in every Case; what differs from one Case to the next is the Disc stickers on its Disc face.
_Avoid_: CD, CD-ROM, record

**Disc face**:
The side of the Disc that faces the visitor when the Case is open: glossy graphite, with the Sheen over it, the Clear ring at its centre and the Disc stickers stuck on it.
_Avoid_: label, label side, top

**Disc sticker**:
A die-cut sticker stuck on the Disc face of a Case. A Disc has five at most. Most carry, in one to four words and never a full sentence, one key idea of what that Case's project was like to work on; the rest are small ornaments without words. Each sits at its own angle, clear of the Clear ring, of the Disc's edge and of the other Disc stickers, and a Disc looks the same on every visit. It is in the project's third-party brand colours with paper and night, and its type is the design system's. It covers the Sheen where it sits; a foil one has a shine of its own, which is not the Sheen. On a narrow screen a Disc carries none: there they would be too small to read.
_Avoid_: sticker (on its own), decal, badge, label

**Sheen**:
The soft-edged wedges of green, violet and blue light that fan out from the centre of the Disc face and shift as the Disc is seen from another angle or as the pointer moves over the open Case. It is reflected light, not print.
_Avoid_: rainbow, hologram, gradient, glow

**Clear ring**:
The clear plastic around the Disc's centre hole, moulded in concentric rings and free of the Sheen. The Tray is seen through it.
_Avoid_: hub, centre, label ring

**Cover**:
The printed image seen behind a Case's glass, laid out like a real game cover. From the top: the Cover strip, with the Cover logo; the Cover title on the project's third-party brand colour; the Cover illustration on its paper panel.
_Avoid_: artwork, thumbnail, poster

**Cover strip**:
The paper strip across the top of a Cover, cut on the right by a night corner with a slanted edge. It carries the Cover logo on its paper; its night corner is plain.
_Avoid_: header, top bar, banner

**Cover logo**:
The project's logo at the left of its Cover strip, printed in night whatever the logo's own colours.
_Avoid_: badge, platform logo

**Cover title**:
The project's name in display type on the brand colour of its Cover, between the Cover strip and the Cover illustration, as large as fits on one line or two. It is in night, or in paper where the brand colour is too dark for night (Fanship).
_Avoid_: Name band, headline, Name heading

**Cover illustration**:
The dithered picture on the paper panel that takes the lower part of a Cover, down to its foot: a scene drawn realistically, not low-poly, in the manner of a video game genre that fits the project (football for La Liga Fantasy). It may be drawn after a specific game's cover, taking its subject and composition, but it is a new drawing: it never reproduces that cover's artwork, title, logo or characters. It is in three inks: paper as its ground, the project's third-party brand colour and night. It shows no recognisable person, crest or logo.
_Avoid_: background, artwork, photo

**Back cover**:
The printed image seen through the back of a Case, on the opposite side from its Cover, laid out like the back of a real game: the Tagline, two Screenshots of the real product, the Feature list, the Requirements strip and the Credits line. It repeats some of what the Details card says and is not where the visitor is expected to read it. It is printed in full on every screen.
_Avoid_: back artwork, inlay, rear insert

**Tagline**:
The short line in display type at the top of a Back cover, three to six words in the voice of a game's back, written for that project.
_Avoid_: slogan, claim, headline

**Screenshot**:
One of the two pictures in square frames on a Back cover: a real screen of the project's product, in its own colours and not dithered. It is the one part of a Case's print outside its three inks.
_Avoid_: capture, thumbnail, preview

**Feature list**:
The project's milestones, printed on its Back cover as a game's features.
_Avoid_: bullets, highlights

**Requirements strip**:
The strip on a Back cover that shows the project's stack as a game's system requirements, its icons in a single ink.
_Avoid_: stack bar, tech list, footer

**Credits line**:
The line on a Back cover with the project's employer, role and period.
_Avoid_: byline, meta, legal line

**Spine**:
The narrow printed strip on each side edge of a Case, carrying the project's name. A Case has two, and they belong to the same printed sheet as its Back cover.
_Avoid_: side label, lomo, edge

**Cascade**:
The row of Cases receding into depth towards the right, each overlapping the one behind it, most recent project at the front, that the visitor moves through one Case at a time. A Case that has been passed leaves by the left.
_Avoid_: slider, carousel, gallery

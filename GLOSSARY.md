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
A colour that belongs to someone else's identity: a client or employer (Celonis, Dixper, Fanship, LaLiga, Bankinter, Dreamfit…) or a technology (Angular, React, AWS…). It appears only inside that party's own logo or icon, or on the print of that party's own Case (its Cover, Back cover and Spines), and is not a palette colour.
_Avoid_: project brand colour, company colour, theme colour

## Page structure

**Section**:
A full-screen part of the page that shows one part of the portfolio (who he is, what he has done) and comes into view as the visitor scrolls.
_Avoid_: block, panel, slide, bento

**Passage**:
The stretch of scroll between two sections, in which the one being left grows towards the visitor and fades away while the next one arrives from the back.
_Avoid_: transition, parallax, zoom

**Planet**:
The planet drawn in dots of palette colours, cut by the top-right corner of the screen, with its halo. It stays still behind every section while the sections pass.
_Avoid_: world, globe, dot field, background

**Intro**:
The first section: who he is.

**Name heading**:
His name, "Sergio Rodríguez Gundín", as the heading of Intro.
_Avoid_: logo, title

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

**Connect bubble**:
The floating circle, "Let's connect", that stays on screen over every section and opens into his contact links (LinkedIn, email).
_Avoid_: CTA, floating button, contact button

**About**:
The last section: more about him.

**Journey**:
The section after Intro, with where he has worked and what he has built there, roles and projects together. It shows one Case per project, standing on the Shelf under the Marquee.
_Avoid_: work, career, projects (as the section's name)

## Journey

**Case**:
A 3D game case, black plastic on the left and clear glass over the front, that stands for one project in Journey.
_Avoid_: card, slide, jewel case, box

**Active Case**:
The one Case on the Shelf that is turned to face the visitor, whose project is the one lit in the Marquee. There is always exactly one; when Journey arrives it is the most recent project's.
_Avoid_: selected card, current slide

**Held Case**:
The Case the visitor has picked up off the Shelf to turn and open. There is at most one, and it is always the Active Case; while it is held, the Active Case does not change.
_Avoid_: selected Case, focused Case, zoomed Case

**Veil**:
The paper-coloured sheet drawn inside the scene between the Shelf and the Held Case, so the Held Case stands out and the other Cases stay faintly in view.
_Avoid_: overlay, backdrop, blur, scrim

**Details card**:
The block of text that describes the Held Case's project: its name, employer, role, period and what was done there. It is on screen only while a Case is held.
_Avoid_: card (on its own), panel, experience card

**Disc**:
The disc that sits inside a Case and is seen when the Case is open.
_Avoid_: CD, CD-ROM, record

**Cover**:
The printed image seen behind a Case's glass, laid out like a real game cover: the Cover illustration with the Cover logo and the Name band on top of it.
_Avoid_: artwork, thumbnail, poster

**Cover illustration**:
The dithered picture that fills a Cover, in the project's third-party brand colours with paper and night. The Cover logo and the Name band always sit over it.
_Avoid_: background, artwork, photo

**Cover logo**:
The project's logo in the top-left corner of its Cover.
_Avoid_: badge, platform logo

**Name band**:
The strip across the full width of the bottom of a Cover that carries the name.
_Avoid_: footer, title bar

**Back cover**:
The printed image seen through the back of a Case, on the opposite side from its Cover.
_Avoid_: back artwork, inlay, rear insert

**Spine**:
The narrow printed strip on each side edge of a Case, carrying the project's name. A Case has two, and they belong to the same printed sheet as its Back cover.
_Avoid_: side label, lomo, edge

**Shelf**:
The row of Cases standing spine-on, most recent project on the left, in which the Active Case is turned to face the visitor and its neighbours move aside to make room.
_Avoid_: Cascade, slider, carousel, gallery, bookshelf

**Marquee**:
The strip above the Shelf with every project's period and, under it, its name in large type. It slides to centre the Active Case's project, and the others are dimmed.
_Avoid_: heading, title strip, ticker, Name band

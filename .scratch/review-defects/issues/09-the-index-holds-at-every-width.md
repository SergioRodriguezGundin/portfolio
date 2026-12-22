# 09: The Index holds at every width

**What to build:** Journey's wide layout starts at 768px and its narrow one ends at 767px. At a fractional width in between, which page zoom produces, neither applies: the Index disappears and the Details card has no layout. The GLOSSARY says the Index "stays in place through the whole of Journey". The two layouts meet with no gap, in the stylesheet and in the script's own check.

**Blocked by:** None (can start immediately).

**Status:** ready-for-agent

- [x] At any width, fractional ones included, exactly one of the two layouts applies.
- [x] The script's narrow-screen check and the stylesheets agree on the same boundary.
- [x] The Passage and the Connect ring's stepping aside use the same boundary.
- [x] Looked at in the browser at 767px, 768px and at a zoom that gives a width between them.

## Comments

**2026-12-22, agent.** The narrow layout is now `(width < 768px)` and the wide one `(width >= 768px)`, in `Journey.astro`, `passage.css` and `MOBILE_QUERY` (which the scene, Journey's script, the settings panel and the Connect ring all read). Looked at in Chromium at 767px, 768px and at a forced device scale of 1.5, 1.25, 1.1 and 1.75, which give widths of 767.2 to 767.45px: there the old pair of queries both fail and the new pair gives exactly the narrow one, and the page looks as it does at 767px. CDP emulation and an iframe both round the width, so only the forced scale shows the gap. Not looked at in Firefox or Safari.

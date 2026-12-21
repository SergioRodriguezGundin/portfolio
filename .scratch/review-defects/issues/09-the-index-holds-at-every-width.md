# 09: The Index holds at every width

**What to build:** Journey's wide layout starts at 768px and its narrow one ends at 767px. At a fractional width in between, which page zoom produces, neither applies: the Index disappears and the Details card has no layout. The GLOSSARY says the Index "stays in place through the whole of Journey". The two layouts meet with no gap, in the stylesheet and in the script's own check.

**Blocked by:** None (can start immediately).

**Status:** ready-for-agent

- [ ] At any width, fractional ones included, exactly one of the two layouts applies.
- [ ] The script's narrow-screen check and the stylesheets agree on the same boundary.
- [ ] The Passage and the Connect ring's stepping aside use the same boundary.
- [ ] Looked at in the browser at 767px, 768px and at a zoom that gives a width between them.

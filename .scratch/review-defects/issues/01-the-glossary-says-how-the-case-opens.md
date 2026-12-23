# 01: The GLOSSARY says how the Case opens

**What to build:** The GLOSSARY describes the site as it is. The Details card entry still promises "the button that opens and closes the Case", which was removed on purpose: the visitor opens and closes the Held Case by clicking or tapping it. The entry says that instead, so a reader of the specification no longer looks for a button that is not there.

**Blocked by:** None (can start immediately).

**Status:** ready-for-agent

- [x] The Details card entry no longer mentions a button.
- [x] The GLOSSARY says, where it fits best (Held Case or Details card), that a click or tap on the Held Case opens and closes it.
- [x] No other GLOSSARY entry or ADR still refers to the button. Older specs under `.scratch/` are history and stay as they are.

## Comments

**2026-12-21, review.** Decided by Sergio: the button does not come back; clicking the Case opens it. Known and left: with no button, the Case cannot be opened from the keyboard or by assistive technology (Esc and the arrows still work).

**2026-12-21, agent.** Done on `review-defects`. The Details card entry drops the button. The Held Case entry now says how it opens: a click on it opens it, a click anywhere closes it, a drag turns it, which is what the section does. ADR 0002 mentions a button only as the folded strip's, already removed, so it stays.

# 02: The visitor chooses the Active Case

**What to build:** scrolling the page no longer moves through the Cascade. The Active Case is state the section keeps, and the visitor changes it by a click on a Case further back, a sideways drag on the Cascade, or the left and right arrow keys. Journey is one screen long for now, whatever the number of Cases, and scrolling carries the visitor straight on to the next section. The Details card, its counter and picking the Case up stay as they are today. See ADR-0002.

The tests that assert one scroll step per Case describe behaviour this ticket removes: rewrite them, do not keep them passing.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] On arrival the most recent project is the Active Case, also when following a link to `#journey`
- [ ] Scrolling through Journey leaves the Active Case as it was
- [ ] Journey's height does not depend on the number of Cases
- [ ] A click on a Case further back makes it the Active Case, without scrolling the page
- [ ] A sideways drag on the Cascade moves one Case
- [ ] The left and right arrow keys move one Case while Journey fills the screen, and do nothing at the first and last Case
- [ ] The up and down arrow keys scroll the page as usual
- [ ] In a form field the arrow keys are left alone
- [ ] The Details card and its counter follow the Active Case
- [ ] The Active Case is not changed before the Passage into Journey has ended
- [ ] The flat list is unchanged

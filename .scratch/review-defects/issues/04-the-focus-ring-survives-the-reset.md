# 04: The focus ring survives the reset

**What to build:** The reset stylesheet takes the outline off every button, so a button shows keyboard focus only where someone remembered to write a focus style by hand. Any button, present or future, shows a visible focus ring by default.

**Blocked by:** None (can start immediately).

**Status:** ready-for-agent

- [x] The reset no longer removes or inherits away the outline of buttons.
- [x] Every button and link on the page shows a visible ring on keyboard focus; the hand-written focus styles of the Index and the Connect ring look as they do today.
- [x] No ring appears on a mouse click.
- [x] Looked at in the browser with Tab, wide and narrow screen.

## Comments

**2026-12-21, agent.** Done on `review-defects`. The reset's `outline: inherit` on `button` is gone, and nothing replaces it: a button with no focus style of its own now shows the browser's ring. The page has seven things that take focus, the six Index entries and the Connect ring's link, and each already had its own ring, so nothing on the page looks different today; the change is for the next button. Looked at in Chromium with Tab, wide and narrow (375): a bare button put on the page for the look shows the browser's ring on Tab and none on a click; the Index entries and the Connect ring keep their 2px ring in the link colour, 4px off, and an Index entry shows none on a click. Not looked at in Firefox or Safari.

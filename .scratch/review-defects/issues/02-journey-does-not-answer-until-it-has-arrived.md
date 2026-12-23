# 02: Journey does not answer until it has arrived

**What to build:** While the visitor is in Intro or in the Passage, Journey is invisible and must not answer. Today its pane is only transparent, so the first Tab from the top of the page lands on the six Index entries, which cannot be seen and whose click is ignored. Until Journey has arrived, nothing inside it can take focus, be reached by assistive technology or take a click; once it has arrived, everything works as now.

The scroll-depth spec: "During the Passage neither Intro nor Journey answers the pointer or the keyboard."

**Blocked by:** None (can start immediately).

**Status:** ready-for-agent

- [x] From the top of the page, Tab does not land on any Index entry; it goes to the next thing that can be seen (the Connect ring).
- [x] Half-way through the Passage the same holds.
- [x] Once Journey has arrived, the Index entries take focus and work as before.
- [x] Scrolling back up into the Passage takes them out of reach again, and focus is not left on an invisible entry.
- [x] With reduced motion, where there is no Passage, the flat list is reachable as it is today.
- [x] Looked at in the browser with the keyboard, wide and narrow screen.

## Comments

**2026-12-21, agent.** Done on `review-defects`. `passage.ts` makes Journey inert until the page says `journey`, and takes focus out of it when the page scrolls back up; the pointer rule in `passage.css` and the `arrived()` checks stay as they were. Looked at in Chromium with the keyboard, wide and narrow: from the top and half-way through the Passage, Tab goes to the Connect ring; once arrived, to the Index. Reduced motion was read in the code, not looked at: `passage.ts` does not run there, so nothing is made inert. Known and left: until the page is scrolled to Journey, its text is out of the accessibility tree and of find-in-page too, as the ticket asks; the same holds for the flat list where motion is welcome but 3D cannot be drawn.

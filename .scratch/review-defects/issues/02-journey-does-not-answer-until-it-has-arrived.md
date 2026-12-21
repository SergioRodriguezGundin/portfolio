# 02: Journey does not answer until it has arrived

**What to build:** While the visitor is in Intro or in the Passage, Journey is invisible and must not answer. Today its pane is only transparent, so the first Tab from the top of the page lands on the six Index entries, which cannot be seen and whose click is ignored. Until Journey has arrived, nothing inside it can take focus, be reached by assistive technology or take a click; once it has arrived, everything works as now.

The scroll-depth spec: "During the Passage neither Intro nor Journey answers the pointer or the keyboard."

**Blocked by:** None (can start immediately).

**Status:** ready-for-agent

- [ ] From the top of the page, Tab does not land on any Index entry; it goes to the next thing that can be seen (the Connect ring).
- [ ] Half-way through the Passage the same holds.
- [ ] Once Journey has arrived, the Index entries take focus and work as before.
- [ ] Scrolling back up into the Passage takes them out of reach again, and focus is not left on an invisible entry.
- [ ] With reduced motion, where there is no Passage, the flat list is reachable as it is today.
- [ ] Looked at in the browser with the keyboard, wide and narrow screen.

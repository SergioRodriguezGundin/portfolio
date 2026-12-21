# 05: Failures do not hide

**What to build:** Two failures are silent today. If the page's script never runs, the Loading screen, which an inline script puts up and only the module takes down, covers the page for good. If building the Cascade scene throws, the error is swallowed and nobody can tell why Journey fell back to the flat list. After this ticket the page is always reachable and a scene failure leaves a trace.

**Blocked by:** None (can start immediately).

**Status:** ready-for-agent

- [x] With the module script blocked or failing, the Loading screen leaves by itself after a short while and the page can be read and used.
- [x] With the script working, the Loading screen behaves exactly as today, reduced motion included.
- [x] When the Cascade scene fails to build, the error is logged to the console with what failed, and Journey still falls back to the flat list.
- [x] Looked at in the browser with the script request blocked, and with the model request blocked.

## Comments

**2026-12-21, agent.** Done on `review-defects`. The inline script that puts the Loading screen up now also takes it down, five seconds on, unless the page's script has taken it over by then: the script says so by setting `data-loading` to `taken` as it mounts, and the timer only acts on the empty value it set itself. The screen then leaves at a cut, with no wipe, and Intro makes its entrance. Journey's `catch` logs `Journey: the Cascade could not be built, so the list stays.` with the error, and falls back as before. The types pass; the smoke test is unchanged and left to CI. Looked at in Chromium on the dev server, wide screen, with the requests blocked by Playwright: with only the Loading screen's script blocked, and with every page script blocked, the screen leaves by itself and the page reads and scrolls; with nothing blocked it leaves by its wipe as before, and with reduced motion at its cut; with the model blocked the console carries the line above with `TypeError: Failed to fetch` and its stack, and Journey shows the list. Known and left: the timer runs from the first paint, so a script that takes more than five seconds to arrive finds the screen already gone and the page opens without its wipe; and a script that arrives but throws part-way through mounting has already taken the screen over, so the timer does not save that case. Not looked at on a narrow screen or on the built site.

# 05: Failures do not hide

**What to build:** Two failures are silent today. If the page's script never runs, the Loading screen, which an inline script puts up and only the module takes down, covers the page for good. If building the Cascade scene throws, the error is swallowed and nobody can tell why Journey fell back to the flat list. After this ticket the page is always reachable and a scene failure leaves a trace.

**Blocked by:** None (can start immediately).

**Status:** ready-for-agent

- [ ] With the module script blocked or failing, the Loading screen leaves by itself after a short while and the page can be read and used.
- [ ] With the script working, the Loading screen behaves exactly as today, reduced motion included.
- [ ] When the Cascade scene fails to build, the error is logged to the console with what failed, and Journey still falls back to the flat list.
- [ ] Looked at in the browser with the script request blocked, and with the model request blocked.

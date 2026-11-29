# 05: Development settings panel for the Cascade

**What to build:** While developing, Sergio opens a settings panel over Journey and tunes the scene by eye: a slider for every scene setting, changing the Cascade live, with a reset and a "copy values" action that gives the current set in the shape the scene settings use. Visitors never see it.

See the spec: `.scratch/journey-cascade/spec.md` (Modules: Settings panel, Scene settings). The prototype's panel on the branch `prototype/journey-cascade` is the reference for what it offers.

**Blocked by:** 02 (The Cascade of Cases, moved by scrolling).

**Status:** ready-for-agent

- [ ] The panel has a slider for each camera, Case, cascade and parallax setting, grouped as in the spec, and shows each current value.
- [ ] Moving a slider changes the Cascade at once.
- [ ] The panel edits the set for the current viewport (desktop or mobile) and says which one it is editing.
- [ ] Reset returns the current set to the values in the code.
- [ ] "Copy values" puts the current set on the clipboard in the same shape as the scene settings, so it can be pasted over them. If the clipboard is unavailable the values can still be selected and copied by hand.
- [ ] The panel can be collapsed, and starts collapsed on a narrow screen.
- [ ] The panel is not rendered in a production build, and a Playwright test asserts it is absent from the page as tested or, if the tests run against the dev server, that it only appears when asked for.
- [ ] `pnpm check` passes.

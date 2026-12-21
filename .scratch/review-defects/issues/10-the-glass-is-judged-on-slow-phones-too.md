# 10: The glass is judged on slow phones too

**What to build:** ADR 0001: "Where a phone cannot keep the Cascade smooth with physical glass, it falls back to glass that only adds reflections." The scene decides by timing a run of consecutive frames in motion, and drops the run whenever the Cascade comes to rest. On a touch screen the only motion it can time is the change of Active Case, which on the slowest phones ends before the run is long enough, so the phones that most need the fallback may never get it. The judgement reaches a verdict on a slow phone within the first change or two of Active Case.

**Blocked by:** None (can start immediately).

**Status:** ready-for-agent

- [ ] With the CPU throttled until frames take more than 33 ms, on a touch-emulated narrow screen, the scene falls back to reflective glass after one or two changes of Active Case.
- [ ] On a machine that keeps the Cascade smooth, the physical glass stays.
- [ ] A single slow frame (a tab coming back, a texture upload) does not trigger the fallback.
- [ ] The fallback, once taken, is kept for the visit, as today.

## Comments

**2026-12-21, review.** Found by reading the code and by arithmetic, not measured on a device. Confirm it first with throttling before changing anything.

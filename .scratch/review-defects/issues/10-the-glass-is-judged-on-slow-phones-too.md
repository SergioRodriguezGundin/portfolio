# 10: The glass is judged on slow phones too

**What to build:** ADR 0001: "Where a phone cannot keep the Cascade smooth with physical glass, it falls back to glass that only adds reflections." The scene decides by timing a run of consecutive frames in motion, and drops the run whenever the Cascade comes to rest. On a touch screen the only motion it can time is the change of Active Case, which on the slowest phones ends before the run is long enough, so the phones that most need the fallback may never get it. The judgement reaches a verdict on a slow phone within the first change or two of Active Case.

**Blocked by:** None (can start immediately).

**Status:** ready-for-agent

- [x] With the CPU throttled until frames take more than 33 ms, on a touch-emulated narrow screen, the scene falls back to reflective glass after one or two changes of Active Case.
- [x] On a machine that keeps the Cascade smooth, the physical glass stays.
- [x] A single slow frame (a tab coming back, a texture upload) does not trigger the fallback.
- [x] The fallback, once taken, is kept for the visit, as today.

## Comments

**2026-12-21, review.** Found by reading the code and by arithmetic, not measured on a device. Confirm it first with throttling before changing anything.

**2026-12-22, agent.** Confirmed first, in Chromium on a GPU, touch-emulated at 390px wide, the CPU throttled six times (frames of 33 to 100 ms): four changes of Active Case and no verdict. The judgement now takes the frames of half a second of motion, five at least, and keeps them from one stretch of motion to the next instead of dropping them at rest. After it, throttled six times: the first change of Active Case gives a verdict of 67 ms over 6 frames, the fallback goes on, and its trial (33 ms over 9 frames) keeps it within the same change. Throttled twenty times (frames of 300 to 600 ms): the fallback goes on in the first change and is kept in the second. Not throttled: every verdict is 16.7 ms and the physical glass stays, a run with a 330 ms frame in it included. Not tried on a real phone, and the case where the fallback is no faster and the physical glass comes back was not seen run.

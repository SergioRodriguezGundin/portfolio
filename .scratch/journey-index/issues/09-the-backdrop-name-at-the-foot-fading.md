# 09: The Backdrop name at the Case's foot, fading

**What to build:** the Backdrop name moves from the middle of the screen to the Active Case's foot, and stops being one flat ultramarine: it is in night. It stays centred on the Stage, behind the Active Case: the Case covers the upper part of its letters and the rest shows below it, clear of the Index. Every letter is night at part strength at its top and fades to nothing at its foot. When the Active Case changes, the old name goes at once and the new one wipes in letter by letter, from its first letter to its last, with the design system's wipe and stagger.

It revises issue 06, which asked for one flat strength and no gradient. It is night for all six projects, and stays in display type and sentence case, at one size for every project, and hidden from assistive technology. On a narrow screen it stays where it is, with the same fade and the same entrance; the period and Role line under it stay at full strength.

**Blocked by:** 06

**Status:** ready-for-agent

- [x] On a wide screen the Backdrop name stands in the lower half of the screen, centred on the Stage, clear of the Index
- [x] Every letter is strongest at its top, never at full strength, and fades to nothing at its foot
- [x] It is night for every project, at the same size
- [x] Changing the Active Case writes the new name at once and wipes it in letter by letter
- [x] The first name, and the one that comes back when the Approach is undone, are there whole
- [x] A name of several words breaks only between its words
- [x] It is still hidden from assistive technology

## Comments

**Agent, 2026-12-17:**

- Each letter is a box of its own with its own fade, so the fade is the same on every letter whatever the name's length, and each can wipe in on its own.
- Two values are tuned by eye, both in `Journey.astro`: `--backdrop-strength`, how strong a letter is at its top (55%), and `--backdrop-fade-end`, how far down the fade reaches nothing (120% of the letter's box). The second is past the box so that the tail of the "y" of "La Liga Fantasy" can still be read; at 100% it reads "Fantasu".
- The longest name, "La Liga Fantasy", takes about 1.6 s to wipe in whole (13 letters, 55 ms apart, 900 ms each).
- On a wide screen the end of the longest name passes behind the Connect ring.
- It was first built in ultramarine, as issue 06 had it; Sergio asked for night once he saw it.
- The design system's "no gradients" has a second exception for it, beside the photo scrim: one palette colour to nothing, never one colour to another.

# 08: An unknown material in the model fails loudly

**What to build:** The Case model names its materials, and the code trusts those names without looking. A model exported with a name the code does not know would be painted with nothing, with a cast hiding it from the types. Loading the model checks every material name against the ones the scene knows and fails with a message that says which name was not expected. With ticket 05, that message reaches the console and Journey falls back to the flat list.

**Blocked by:** None (can start immediately).

**Status:** ready-for-agent

- [x] Loading a model with an unknown material name fails with an error naming it.
- [x] The cast that hid the missing material is gone; the types say what the loader guarantees.
- [x] The current model loads and looks as today.

## Comments

**2026-12-21, agent.** Done on `review-defects`. The Case model keeps the names it takes as two lists, the two prints and the seven that are the same in every Case, and the material types come from them. Loading checks each mesh's material name and throws `Case model: "<mesh>" is made of "<name>", which is not one of …`. The cast in the scene hid a second case, a print on a part of the interior, which the scene has no material for: the loader refuses that too, and a part's type now says an interior part carries only a shared material, so the scene indexes its materials with no cast. The types pass. Looked at in Chromium on the dev server, wide screen: the current model loads with a clean console, and the Cascade, the Held Case closed and the open Case with its Disc look as before. With the model's bytes changed on their way to the page, `papel` to `papex` gives `"folleto_portada_2" is made of "papex", which is not one of …`, and `cd_canto` to `portada` gives `"cd_3", in the interior, is made of "portada", …`; both reach the console through ticket 05's line and Journey shows the list. Not looked at on a narrow screen.

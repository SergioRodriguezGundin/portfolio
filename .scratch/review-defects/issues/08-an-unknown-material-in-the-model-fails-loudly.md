# 08: An unknown material in the model fails loudly

**What to build:** The Case model names its materials, and the code trusts those names without looking. A model exported with a name the code does not know would be painted with nothing, with a cast hiding it from the types. Loading the model checks every material name against the ones the scene knows and fails with a message that says which name was not expected. With ticket 05, that message reaches the console and Journey falls back to the flat list.

**Blocked by:** None (can start immediately).

**Status:** ready-for-agent

- [ ] Loading a model with an unknown material name fails with an error naming it.
- [ ] The cast that hid the missing material is gone; the types say what the loader guarantees.
- [ ] The current model loads and looks as today.

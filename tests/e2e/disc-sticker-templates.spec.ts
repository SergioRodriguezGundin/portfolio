import { expect, test } from '@playwright/test';
import { chooseDiscStickers, ORNAMENTS, WORD_TEMPLATES } from '../../src/scripts/disc-sticker-templates';

// Which template each idea gets, and which ornaments are added, worked out from the seed. These
// run the choice itself, with no page.

const SEEDS = Array.from({ length: 200 }, (_, i) => i * 7919 + 1);

test('the same seed gives the same templates', () => {
  for (const seed of SEEDS) expect(chooseDiscStickers(seed, 3)).toEqual(chooseDiscStickers(seed, 3));
});

test('each idea gets a template with words, and no template is used twice on one Disc', () => {
  for (const seed of SEEDS) {
    for (const ideas of [1, 2, 3]) {
      const { words, ornaments } = chooseDiscStickers(seed, ideas);
      expect(words).toHaveLength(ideas);
      for (const template of words) expect(WORD_TEMPLATES).toContain(template);
      for (const ornament of ornaments) expect(ORNAMENTS).toContain(ornament);
      const all = [...words, ...ornaments];
      expect(new Set(all).size, `seed ${seed}`).toBe(all.length);
    }
  }
});

test('ornaments are added up to five Disc stickers in all', () => {
  expect(chooseDiscStickers(1, 3).ornaments).toHaveLength(2);
  expect(chooseDiscStickers(1, 2).ornaments).toHaveLength(3);
  // Three ornaments at most, as none is used twice: one idea makes a Disc of four.
  expect(chooseDiscStickers(1, 1).ornaments).toHaveLength(3);
});

test('over many seeds every template and every ornament is picked', () => {
  const seen = new Set<string>();
  for (const seed of SEEDS) {
    const { words, ornaments } = chooseDiscStickers(seed, 3);
    for (const name of [...words, ...ornaments]) seen.add(name);
  }
  expect([...seen].sort()).toEqual([...WORD_TEMPLATES, ...ORNAMENTS].sort());
});

test("the projects' seeds 1 to 6 do not all give the same templates", () => {
  const discs = new Set([1, 2, 3, 4, 5, 6].map((seed) => JSON.stringify(chooseDiscStickers(seed, 3))));
  expect(discs.size).toBeGreaterThan(3);
});

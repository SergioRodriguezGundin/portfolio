import { defineCollection, z } from 'astro:content';

/** Whether a text has from `min` to `max` words. */
const hasWords = (min: number, max: number) => (text: string) => {
  const words = text.split(/\s+/).filter(Boolean).length;
  return words >= min && words <= max;
};

// The one source for Journey: one entry per project, each carrying the role it was built in.
const projectsCollection = defineCollection({
  type: 'data',
  schema: z.object({
    // 1 is the most recent project.
    sortOrder: z.number(),
    title: z.string(),
    employer: z.string(),
    role: z.string(),
    period: z.string(),
    // The Role line: what he was in the project and for whom.
    roleLine: z
      .string()
      .trim()
      .refine(hasWords(1, 10), 'A Role line has one to ten words.'),
    logo: z.string(),
    // Third-party brand colours: they appear only on the print of this project's Case.
    brandColours: z.array(z.string()).min(1),
    // The Cover illustration; without one its panel on the Cover is bare paper.
    illustration: z.string().optional(),
    // The Tagline at the top of the Back cover, in the voice of a game's back.
    tagline: z
      .string()
      .trim()
      .refine(hasWords(3, 6), 'A Tagline has three to six words.'),
    // The Screenshots on the Back cover; without them the Back cover closes up.
    screenshots: z.array(z.string()).max(2).optional(),
    description: z.string(),
    // The key ideas of what the project was like to work on: the words of its Disc stickers,
    // and a list in its Details card. Never a full sentence.
    discStickers: z
      .array(
        z
          .string()
          .trim()
          .max(24)
          .refine(hasWords(1, 4), 'A Disc sticker carries one to four words.'),
      )
      .min(1)
      .max(3),
    milestones: z.array(z.object({
      strongPoints: z.array(z.string()).optional(),
      title: z.string(),
      icon: z.string().optional(),
    })),
    stack: z.array(z.object({
      name: z.string(),
      icon: z.string(),
    })),
    url: z.string().url().optional(),
  }),
});

export const collections = {
  projects: projectsCollection,
};

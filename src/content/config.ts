import { defineCollection, z } from 'astro:content';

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
    logo: z.string(),
    // Third-party brand colours: they appear only on this project's Cover.
    brandColours: z.array(z.string()).min(1),
    // The Cover illustration; without one the Cover is a flat fill in the first brand colour.
    illustration: z.string().optional(),
    description: z.string(),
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
    // Fields whose values stand in until Sergio supplies the real ones.
    placeholders: z.array(z.enum(['description', 'milestones', 'stack', 'logo', 'brandColours'])).optional(),
  }),
});

export const collections = {
  projects: projectsCollection,
};

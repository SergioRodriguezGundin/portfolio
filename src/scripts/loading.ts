// What the Loading screen waits for: the parts of the page that arrive after its markup. Each
// part's own script says when it has arrived, or when it is not coming (with reduced motion, or
// where the browser cannot draw it), and the Loading screen reads how much of the page is here.

const PARTS = ['display type', 'text type', 'grid', 'portrait', 'covers', 'case model', 'cascade'] as const;
export type Part = (typeof PARTS)[number];

const here = new Set<Part>();

/** The parts are here, or will not come: either way the page no longer waits for them. */
export function settle(...parts: Part[]) {
  for (const part of parts) here.add(part);
}

/** How much of the page has arrived, 0 to 1. */
export function shareSettled(): number {
  return here.size / PARTS.length;
}

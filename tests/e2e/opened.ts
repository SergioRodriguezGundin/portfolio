// The `test` of every spec but the Loading screen's own: the page opens without the Loading
// screen, as it is once the screen has left, so no test spends its first seconds waiting behind it.
import { test as base } from '@playwright/test';

export const test = base.extend({
  page: async ({ page }, use) => {
    await page.addInitScript(() => {
      (window as { __noLoadingScreen?: boolean }).__noLoadingScreen = true;
    });
    await use(page);
  },
});

export { expect, type Locator, type Page } from '@playwright/test';

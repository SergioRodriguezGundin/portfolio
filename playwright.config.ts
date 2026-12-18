import { defineConfig, devices } from '@playwright/test';
import { CASCADE_PIXEL_SHARE } from './tests/e2e/scene-pixels';

const port = 4322;

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: 'list',
  // The 3D scenes are drawn in software here, on every core a page can get. With a worker for
  // every other core the pages starve each other and tests time out at random, so no more than
  // four run at once. CI's runner has fewer cores than that and keeps Playwright's own count.
  workers: process.env.CI ? undefined : 4,
  // Software drawing is slow on a small runner: a page can take several seconds to build its scenes.
  timeout: 90_000,
  expect: { timeout: 15_000 },
  use: {
    baseURL: `http://localhost:${port}`,
  },
  projects: [
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } },
    },
    {
      name: 'mobile',
      use: { ...devices['Desktop Chrome'], viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true },
    },
  ],
  webServer: {
    // The tests run against the dev server: only there can they open the page without the Loading
    // screen, and only there does the settings panel exist. A production build carries neither.
    // Run node directly: through pnpm, Windows leaves the server running after the tests.
    command: `node node_modules/astro/astro.js dev --port ${port}`,
    url: `http://localhost:${port}`,
    env: { PUBLIC_CASCADE_PIXEL_SHARE: String(CASCADE_PIXEL_SHARE) },
    // Always a fresh server: a reused one can serve another branch and turn tests green by accident.
    reuseExistingServer: false,
    timeout: 120_000,
  },
});

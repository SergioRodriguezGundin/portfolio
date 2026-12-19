import { defineConfig, devices } from '@playwright/test';

const port = 4322;
const astro = 'node node_modules/astro/astro.js';

export default defineConfig({
  testDir: './tests',
  forbidOnly: !!process.env.CI,
  reporter: 'list',
  // One page at a time: the 3D scene can be drawn in software, and two would starve each other.
  workers: 1,
  timeout: 150_000,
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
    // The production build, as Vercel serves it.
    // Run node directly: through pnpm, Windows leaves the server running after the tests.
    command: `${astro} build && ${astro} preview --port ${port}`,
    url: `http://localhost:${port}`,
    // Always a fresh server: a reused one can serve another branch and turn the test green by accident.
    reuseExistingServer: false,
    timeout: 120_000,
  },
});

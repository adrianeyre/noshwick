import { defineConfig, devices } from '@playwright/test';

// Set BASE_URL to test a deployed site. Without it, Playwright serves the built app.
const liveURL = process.env['BASE_URL'];
const localURL = 'http://localhost:4173';
/** The Level editor is a build of its own, which is never deployed. */
const editorURL = 'http://localhost:4174';
const EDITOR_TESTS = /editor\.spec\.ts$/;
/** Chromium runs every test, and the other browsers only what a player can't do without. */
const grep = /@core/;
const isCI = Boolean(process.env['CI']);

// Small, because without a graphics card the processor draws every pixel.
const viewport = { width: 800, height: 600 };

// Headless Chromium ignores a Mac's graphics card unless told otherwise.
const graphics = { launchOptions: { args: process.platform === 'darwin' ? ['--use-angle=metal'] : [] } };

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  // Without a graphics card, as in CI, the browser draws every frame with the processor, so the game runs slowly.
  timeout: 90_000,
  expect: { timeout: 15_000 },
  reporter: isCI ? [['list'], ['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: liveURL ?? localURL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    // It would answer before the tests that stand in for the network. offline.spec.ts lets it work.
    serviceWorkers: 'block',
  },
  projects: [
    {
      name: 'chromium',
      testIgnore: EDITOR_TESTS,
      use: {
        ...devices['Desktop Chrome'],
        viewport,
        ...graphics,
      },
    },
    { name: 'firefox', testIgnore: EDITOR_TESTS, grep, use: { ...devices['Desktop Firefox'], viewport } },
    { name: 'webkit', testIgnore: EDITOR_TESTS, grep, use: { ...devices['Desktop Safari'], viewport } },
    // One of the baseline phones in PRD section 11. It uses WebKit.
    { name: 'phone', testIgnore: EDITOR_TESTS, grep, use: { ...devices['iPhone 12'] } },
    ...(liveURL
      ? []
      : [
          {
            // Level designers use a computer, so one browser is enough.
            name: 'editor',
            testMatch: EDITOR_TESTS,
            use: { ...devices['Desktop Chrome'], ...graphics, baseURL: editorURL, viewport: { width: 1280, height: 800 } },
          },
        ]),
  ],
  ...(liveURL
    ? {}
    : {
        webServer: [
          {
            // CI downloads the app that its build job made.
            command: isCI ? 'pnpm preview' : 'pnpm build && pnpm preview',
            url: localURL,
            reuseExistingServer: false,
          },
          { command: 'pnpm preview:editor', url: `${editorURL}/editor.html`, reuseExistingServer: false },
        ],
      }),
});

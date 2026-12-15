const { nxE2EPreset } = require('@nx/cypress/plugins/cypress-preset');
const { defineConfig } = require('cypress');

const serveAll =
  'npx nx run-many -t serve -p shell drums bass keys --parallel=4';
const serveAllStatic =
  'npx nx run-many -t serve-static -p shell drums bass keys --parallel=4';
const remoteEntries = [4201, 4202, 4203].map(
  (port) => `http://localhost:${port}/remoteEntry.json`,
);

const preset = nxE2EPreset(__filename, {
  cypressDir: 'src',
  webServerCommands: {
    default: process.env['CI'] ? serveAllStatic : serveAll,
    production: serveAllStatic,
  },
  ciWebServerCommand: serveAllStatic,
  ciBaseUrl: 'http://localhost:4200',
  webServerConfig: { timeout: 5 * 60 * 1000 },
});

/** The preset only waits for the shell; the instruments are served by separate processes. */
async function waitForRemotes(timeoutMs = 5 * 60 * 1000): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  for (const url of remoteEntries) {
    while (
      !(await fetch(url)
        .then((r) => r.ok)
        .catch(() => false))
    ) {
      if (Date.now() > deadline) {
        throw new Error(`Remote entry ${url} did not respond in time`);
      }
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
  }
}

module.exports = defineConfig({
  e2e: {
    ...preset,
    baseUrl: 'http://localhost:4200',
    defaultCommandTimeout: 10000,
    async setupNodeEvents(
      on: Cypress.PluginEvents,
      config: Cypress.PluginConfigOptions,
    ) {
      // Cypress clicks are not trusted user gestures, so the AudioContext would stay suspended.
      on('before:browser:launch', (browser, launchOptions) => {
        if (browser.family === 'chromium' && browser.name !== 'electron') {
          launchOptions.args.push('--autoplay-policy=no-user-gesture-required');
        }
        return launchOptions;
      });
      const result = await preset.setupNodeEvents(on, config);
      await waitForRemotes();
      return result;
    },
  },
});


const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests',

  timeout: 90000,

  expect: {
    timeout: 15000
  },

  fullyParallel: false,
  retries: 0,

  reporter: [
    ['list'],
    ['html', { open: 'never' }]
  ],

  use: {
    browserName: 'chromium',
    headless: false,

    viewport: {
      width: 1366,
      height: 768
    },

    launchOptions: {
      args: ['--window-size=1366,768']
    },

    actionTimeout: 20000,
    navigationTimeout: 30000,

    screenshot: 'only-on-failure',
    trace: 'retain-on-failure'
  }
});

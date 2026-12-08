
const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests',

  timeout: 90000,

  expect: {
    timeout: 10000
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
      width: 1920,
      height: 1080
    },

    actionTimeout: 15000,

    screenshot: 'only-on-failure',

    trace: 'retain-on-failure'
  }
});

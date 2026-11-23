const { defineConfig } = require('@playwright/test');

const baseURL = 'http://127.0.0.1:13761';

module.exports = defineConfig({
  testDir: './tests/e2e',
  outputDir: './test-results',
  use: { baseURL, channel: 'chrome', viewport: { width: 390, height: 844 } },
  webServer: {
    command: 'vite preview --outDir dist/build/h5 --host 127.0.0.1 --port 13761 --strictPort',
    env: { UNI_INPUT_DIR: __dirname },
    url: baseURL,
  },
});

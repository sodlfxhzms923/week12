const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
    testDir: './e2e',

    timeout: 30000,

    workers: 1,

    retries: 0,

    reporter: [
        ['list'],
        ['html', { open: 'never' }]
    ],

    outputDir: 'test-results',

    use: {
        browserName: 'chromium',
        baseURL: 'http://127.0.0.1:3000',
        headless: true,
        screenshot: 'only-on-failure',
        trace: 'retain-on-failure'
    },

    webServer: {
        command: 'npm start',
        url: 'http://127.0.0.1:3000/api/health',
        timeout: 30000,
        reuseExistingServer: false,
        env: {
            PORT: '3000'
        }
    }
});

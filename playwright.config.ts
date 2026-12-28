import { defineConfig } from '@playwright/test';

const baseURL = process.env.SITE_URL || 'http://127.0.0.1:4372';
export default defineConfig({
  testDir: 'tests',
  use: { baseURL, reducedMotion: 'reduce' },
  webServer: process.env.SITE_URL
    ? undefined
    : {
        command: 'npm run dev -- --host 127.0.0.1 --port 4372 --ignore-lock',
        url: baseURL,
        timeout: 60_000,
      },
  projects: [
    { name: 'desktop', use: { browserName: 'chromium', viewport: { width: 1440, height: 960 } } },
    { name: 'mobile', use: { browserName: 'webkit', viewport: { width: 390, height: 844 } } },
  ],
});

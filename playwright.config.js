import { defineConfig } from '@playwright/test'

const localURL = ['http:', '', '127.0.0.1:4173', 'habit-tracker', ''].join('/')

export default defineConfig({
  testDir: './e2e',
  use: {
    browserName: 'chromium',
    baseURL: process.env.BASE_URL || localURL,
  },
  webServer: process.env.BASE_URL ? undefined : {
    command: 'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort',
    url: localURL,
  },
})

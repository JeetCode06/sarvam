import { defineConfig, devices } from "@playwright/test";

const URL = "http://localhost:3100";

export default defineConfig({
  testDir: "e2e",
  use: {
    baseURL: URL,
    permissions: ["microphone"],
    launchOptions: {
      args: [
        "--use-fake-device-for-media-stream",
        "--use-fake-ui-for-media-stream",
      ],
    },
  },
  projects: [
    { name: "desktop", use: devices["Desktop Chrome"] },
    { name: "phone", use: devices["Pixel 7"] },
  ],
  webServer: {
    command: "npm run build && npm run start -- --port 3100",
    url: URL,
    reuseExistingServer: true,
    timeout: 120_000,
  },
});

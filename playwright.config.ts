import { defineConfig, devices } from "@playwright/test";

const url = "http://127.0.0.1:3184";

export default defineConfig({
    testDir: "./e2e",
    forbidOnly: !!process.env.CI,
    retries: 0,
    reporter: [["list"], ["html", { open: "never" }]],
    use: {
        baseURL: url,
        acceptDownloads: true,
        trace: "retain-on-failure",
        screenshot: "only-on-failure",
    },
    projects: [{
        name: "chromium",
        use: {
            ...devices["Desktop Chrome"],
            launchOptions: {
                executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,
            },
        },
    }],
    webServer: {
        command: "npm run start -- --hostname 127.0.0.1 --port 3184",
        url,
        reuseExistingServer: false,
        timeout: 60_000,
    },
});

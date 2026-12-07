// Run from the repository root:
//   npx playwright test -c packages/gui3-atlas-framework/component-atlas/qa/playwright.config.mjs
// Both engines are required. Add `--project=chromium` or `--project=firefox` to run one.
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const port = Number(process.env.GUI3_ATLAS_PORT ?? 4329);

export default {
  testDir: ".",
  testMatch: /.*\.spec\.mjs$/,
  timeout: 60_000,
  reporter: [["line"]],
  // Results stay out of the checkout, so a verify-only run writes no repository files.
  outputDir: join(tmpdir(), "gui3-component-atlas-qa"),
  use: { baseURL: `http://127.0.0.1:${port}`, trace: "off" },
  webServer: {
    command: "node serve.mjs",
    cwd: fileURLToPath(new URL(".", import.meta.url)),
    url: `http://127.0.0.1:${port}/shell/index.html`,
    reuseExistingServer: true,
  },
  projects: [
    { name: "chromium", use: { browserName: "chromium" } },
    { name: "firefox", use: { browserName: "firefox" } },
  ],
};

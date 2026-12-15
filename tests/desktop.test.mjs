import test from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright";
test("packaged desktop entry uses only local assets and handles native responses and errors", async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
  });
  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(5000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.addInitScript(() => {
      window.isTauri = true;
      window.calls = [];
      window.__TAURI_INTERNALS__ = {
        metadata: {
          currentWindow: { label: "main" },
          currentWebview: { label: "main" },
        },
        transformCallback: () => 1,
        invoke: async (cmd, args) => {
          window.calls.push(cmd);
          if (cmd === "plugin:window|available_monitors")
            return [
              {
                scaleFactor: 1,
                position: { x: 0, y: 0 },
                size: { width: 1920, height: 1080 },
                workArea: {
                  position: { x: 0, y: 0 },
                  size: { width: 1920, height: 1080 },
                },
              },
            ];
          if (cmd === "plugin:window|outer_position") return { x: 0, y: 0 };
          if (cmd === "plugin:window|inner_size")
            return { width: window.innerWidth, height: window.innerHeight };
          if (cmd === "metrics") return { cpu: null, ram: null };
          if (cmd === "preview_files" && args.scope === "desktop")
            return {
              items: [{ name: "example.md", size: 32 }],
              skipped: 1,
              truncated: false,
            };
          if (cmd === "preview_files") throw Error("denied");
          if (cmd === "disk_space") return [2 ** 30, 4 * 2 ** 30];
          return null;
        },
      };
    });
    await page.route("**/*", (route) => {
      const path = new URL(route.request().url()).pathname;
      return ["/index.html", "/app.js", "/app.css"].includes(path)
        ? route.fulfill({ path: "dist/desktop" + path })
        : route.abort();
    });
    await page.goto("http://localhost/index.html");
    await page.getByTitle("快速啟動", { exact: true }).click();
    await page.getByText("檔案分類", { exact: true }).click();
    await page.getByText("桌面分析").click();
    await page.getByText("example.md").waitFor();
    await page.getByText("下載分類").click();
    await page.getByRole("alert").waitFor();
    assert.equal(await page.getByText("example.md").count(), 0);
    await page.getByText("系統磁碟", { exact: true }).click();
    await page.getByText("系統磁碟可用 1.0 / 4.0").waitFor();
    await page.keyboard.press("Escape");
    await page.getByTitle("桌面模式").click();
    await page.setViewportSize({ width: 368, height: 614 });
    await page.locator(".desk .ex-companion").waitFor();
    await page.getByTitle("跟小芽打招呼").click();
    await page.locator(".desk .sprout.happy").waitFor();
    await page.getByTitle("回到工作台").click();
    await page.setViewportSize({ width: 1200, height: 830 });
    await page.locator(".full .ex-clock").waitFor();
    await page.waitForFunction(
      () => window.calls.filter((c) => c === "plugin:window|set_size").length >= 3,
    );
    const calls = await page.evaluate(() => window.calls);
    assert(calls.includes("read_state") && calls.includes("plugin:window|show"));
    assert(
      calls.includes("plugin:window|set_always_on_top") &&
        calls.filter((c) => c === "plugin:window|set_size").length >= 3,
    );
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});

import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { chromium } from "playwright";
const backup = "releases/IDLE.OS-V0.2.html";
const built = "dist/IDLE.OS.html";
test("immutable V0.2 backup", () => {
  assert.equal(
    createHash("sha256").update(readFileSync(backup)).digest("hex"),
    "3eea62bc936d6e4c5c1cfd284899cfc3f3628e956df91ea9509c50606c867bde",
  );
});
test("resource conversion, upgrades, research and dependencies", async () => {
  const source =
    readFileSync("src/engine.js", "utf8") +
    "\nexport {fresh,advance,techs,act,available}";
  const { fresh, advance, techs, act, available } = await import(
    "data:text/javascript;base64," + Buffer.from(source).toString("base64")
  );
  const start = advance(fresh(0), 15000);
  assert.equal(start.energy, 110);
  assert.equal(start.data, 25);
  assert.equal(act(start, { type: "upgrade", key: "core" }).energy, 75);
  assert.equal(available(start, 1), false);
  const done = act(start, { type: "research", id: 0 });
  assert.equal(available(done, 1), true);
  assert.equal(done.data, 0);
  assert.equal(techs.length, 20);
});
test("V0.2 standalone -> restored build with no network and the same storage", async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 1920, height: 1080 },
    });
    const failures = [];
    page.setDefaultTimeout(4500);
    page.on("pageerror", (e) => {
      failures.push(e.message);
      console.error(e.message);
    });
    const url = "http://localhost/IDLE.OS.html";
    let path = backup;
    await page.route("**/*", (r) => {
      if (r.request().url() === url)
        return r.fulfill({ path, contentType: "text/html" });
      failures.push(r.request().url());
      return r.abort();
    });
    await page.goto(url);
    await page.getByTestId("core").getByText("升級").click();
    await page.getByTitle("偏好設定").click();
    await page.getByText("開發者模式").click();
    await page.getByText("進入測試存檔").click();
    await page.getByText("展示全部 18 個元件").click();
    await page.getByTitle("圖鑑", { exact: true }).click();
    await page.locator(".garden button").first().click();
    path = built;
    await page.reload();
    await page.getByTestId("core").getByText("Lv. 2").waitFor();
    await page.getByTitle("偏好設定").click();
    await page.getByText("開發者模式").click();
    await page.getByText("進入測試存檔").click();
    await page.keyboard.press("Escape");
    await page.getByTestId("synth").waitFor();
    assert.equal(await page.locator(".card").count(), 18);
    await page.getByTitle("科技樹", { exact: true }).click();
    assert.equal(await page.locator(".map button.learned").count(), 20);
    await page.keyboard.press("Escape");
    await page.getByTitle("圖鑑", { exact: true }).click();
    await page.getByText("佩戴 雛菊").waitFor();
    await page.keyboard.press("Escape");
    await page.getByTestId("core").getByText("升級").click();
    const save = await page.evaluate(() =>
      JSON.parse(localStorage.getItem("idle.os.v2")),
    );
    assert.equal(save.lab.game.core, 11);
    assert.equal(save.main.game.core, 2);
    assert.deepEqual(failures, []);
  } finally {
    await browser.close();
  }
});

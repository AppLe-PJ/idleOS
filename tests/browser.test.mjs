import { chromium } from "playwright";
import assert from "node:assert/strict";
import test from "node:test";
const open = async (fn) => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 1920, height: 1080 },
    });
    const errors = [];
    page.on("pageerror", (e) => {
      errors.push(e.message);
      console.error(e.message);
    });
    page.setDefaultTimeout(12000);
    await page.route("**/*", (r) =>
      r.request().url() === "http://localhost/"
        ? r.fulfill({ path: "dist/IDLE.OS.html", contentType: "text/html" })
        : r.abort(),
    );
    await page.goto("http://localhost/");
    await page.getByTestId("core").waitFor();
    await fn(page, () => page.evaluate(() => JSON.parse(localStorage.getItem("idle.os.v3"))));
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
};
async function lab(page) {
  await page.getByTitle("偏好設定").click();
  await page.getByText("開發者模式").click();
  await page.getByText("進入測試存檔").click();
}
test("research filters, zoom, purchase and queue", () =>
  open(async (page, read) => {
    await lab(page);
    await page.getByText("填滿資源").click();
    await page.keyboard.press("Escape");
    await page.getByText("立即研究").click();
    await page.getByTitle("科技樹", { exact: true }).click();
    await page.getByLabel("研究分支").selectOption("4");
    assert.equal(await page.locator(".map button").count(), 15);
    await page.getByTitle("放大科技樹").click();
    await page.getByLabel("搜尋科技").fill("排程佇列");
    await page.locator(".map button").click();
    await page.locator(".decision .dark").click();
    assert.equal((await read()).lab.game.job.id, 76);
    await page.keyboard.press("Escape");
    await page.getByTitle("偏好設定").click();
    await page.getByText("開發者模式").click();
    await page.getByText("快轉 1h").click();
    assert.deepEqual((await read()).lab.game.tech, [0, 76]);
    await page.keyboard.press("Escape");
    await page.getByTitle("科技樹", { exact: true }).click();
    for (const q of ["薄膜", "介質"]) {
      await page.getByLabel("搜尋科技").fill(q);
      await page.locator(".map button").click();
      await page.getByText("加入排程").click();
    }
    assert.deepEqual((await read()).lab.game.queue, [20, 21]);
  }));
test("time simulation, evolution, catalog and confirmed reset", () =>
  open(async (page, read) => {
    await lab(page);
    for (const [label, n] of [
      ["1 小時", 2],
      ["1 天", 41],
      ["7 天", 85],
      ["30 天", 120],
    ]) {
      await page.getByRole("button", { name: label, exact: true }).click();
      assert.equal((await read()).lab.game.tech.length, n);
    }
    await page.keyboard.press("Escape");
    await page.locator(".ex-core[data-chassis='6']").waitFor();
    await page.locator(".habitat.starDust").waitFor();
    await page.getByTitle("圖鑑", { exact: true }).click();
    await page.getByTitle("Quantum").click();
    await page.getByText("套用外觀", { exact: true }).click();
    await page.keyboard.press("Escape");
    await page.locator(".ex-core[data-chassis='4']").waitFor();
    assert.equal((await read()).lab.game.core, 100);
    await page.getByTitle("生產調度").click();
    await page.getByText("預覽重構").click();
    assert.equal((await read()).lab.game.cycles, 0);
    await page.getByText("確認重構").click();
    const s = await read();
    assert.equal(s.main.game.cycles, 0);
    assert.equal(s.lab.game.cycles, 1);
    assert.equal(s.lab.game.collection.core, 6);
  }));
test("display settings, workspace and local tools", () =>
  open(async (page, read) => {
    await page.getByTitle("偏好設定").click();
    await page.getByText("緊湊", { exact: true }).click();
    await page.getByText("85%", { exact: true }).first().click();
    await page.getByText("儲存目前預設").click();
    await page.keyboard.press("Escape");
    assert.equal((await read()).sound.scale, 85);
    assert.equal((await read()).sound.density, 0);
    await page.getByPlaceholder("新增任務…").fill("喝水");
    await page.getByTitle("新增任務").click();
    await page.getByRole("checkbox").click();
    await page.getByTitle("快速筆記", { exact: true }).click();
    await page.locator("textarea").fill("種花");
    await page.getByText("儲存筆記").click();
    await page.reload();
    await page.getByTitle("快速啟動", { exact: true }).click();
    assert(await page.getByText("小算盤").isDisabled());
    await page.getByText("暫存分析").click();
    await page
      .locator('input[type="file"]')
      .first()
      .setInputFiles(
        ["draft.tmp", "art.aep"].map((name) => ({
          name,
          mimeType: "text/plain",
          buffer: Buffer.from("private"),
        })),
      );
    await page.getByText("draft.tmp").waitFor();
    assert(!(await page.locator("dialog").innerText()).includes("art.aep"));
    const s = await read();
    assert.equal(s.main.tools.note, "種花");
    assert(s.main.tools.tasks[0].done);
    assert(!JSON.stringify(s).includes("draft.tmp"));
  }));
test("all 19 widgets fit, mirror spends crystals, and mute suppresses sounds", () =>
  open(async (page, read) => {
    await page.evaluate(() => {
      const create = AudioContext.prototype.createOscillator;
      window.voices = 0;
      AudioContext.prototype.createOscillator = function () {
        window.voices++;
        return create.call(this);
      };
    });
    await lab(page);
    await page.getByText("展示全部 19 個元件").click();
    await page.getByTestId("mirror").waitFor();
    assert.equal(await page.locator(".ex").count(), 19);
    assert(await page.evaluate(() => window.voices > 0));
    await page.getByTitle("靜音", { exact: true }).click();
    const voices = await page.evaluate(() => window.voices);
    await page.getByTestId("mirror").locator("button.mirrorButton").click();
    assert.equal((await read()).lab.game.crystals, 9);
    assert.equal(await page.evaluate(() => window.voices), voices);
    for (const width of [1920, 1200, 798, 370]) {
      await page.setViewportSize({ width, height: 1080 });
      await page.waitForTimeout(600);
      const clipped = await page
        .locator(".ex")
        .evaluateAll((elements) =>
          elements
            .filter((c) => c.scrollWidth > c.clientWidth + 3 || c.scrollHeight > c.clientHeight + 3)
            .map((c) => c.className),
        );
      assert.deepEqual(clipped, []);
    }
  }));
test("geometry and classic swap in place, persist and preserve actions", () =>
  open(async (page, read) => {
    const core = page.getByTestId("core"),
      chip = page.getByTestId("processor");
    await page.getByTitle("偏好設定").click();
    await page.getByRole("button", { name: "幾何", exact: true }).click();
    await page.keyboard.press("Escape");
    await core.locator('[data-glyph="core"].machine').waitFor();
    await page.getByTitle("點擊充能").click();
    await page.getByTitle("暫停運算").click();
    const before = await read();
    await page.getByTitle("偏好設定").click();
    await page.getByRole("button", { name: "經典", exact: true }).click();
    await page.keyboard.press("Escape");
    await core.locator(".reactor").waitFor();
    assert.equal(await page.locator(".glyph").count(), 0);
    await page.reload();
    await chip.locator(".machine:not(.glyph)").waitFor();
    assert.equal((await read()).sound.appearance, "classic");
    await page.getByTitle("圖鑑", { exact: true }).click();
    await page.getByRole("button", { name: "幾何", exact: true }).click();
    const rows = await page
      .locator(".catalog")
      .evaluateAll((rows) =>
        rows.map((row) =>
          [...row.querySelectorAll("button .glyph")].map((el) => [
            el.innerHTML,
            el.clientWidth,
            el.clientHeight,
          ]),
        ),
      );
    assert.equal(rows.length, 5);
    for (const row of rows) {
      assert.equal(new Set(row.map((r) => r[0])).size, 6);
      assert.equal(new Set(row.map((r) => r[1] + ":" + r[2])).size, 1);
      assert(row[0][1] >= 32 && row[0][1] <= 48);
    }
    await page.keyboard.press("Escape");
    await page.reload();
    await chip.locator(".stalled .glyph").waitFor();
    const after = await read();
    assert.equal(after.main.game.taps, before.main.game.taps);
    assert.deepEqual(after.main.boards, before.main.boards);
    await page.getByTitle("恢復運算").click();
    await page.getByTitle("跟小芽打招呼").click();
    await page.locator(".buddy .glyph.happy").waitFor();
    await page.getByTitle("生產調度").click();
    assert(await page.getByRole("switch", { name: "溢出轉換" }).isDisabled());
    await page.keyboard.press("Escape");
    await lab(page);
    await page.getByText("展示全部 19 個元件").click();
    await page.getByTitle("生產調度").click();
    await page.getByRole("switch", { name: "溢出轉換" }).click();
    assert.equal((await read()).lab.game.overflow, true);
    assert.equal((await read()).main.game.overflow, false);
  }));

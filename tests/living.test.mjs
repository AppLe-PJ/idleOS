import test from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { readFileSync } from "node:fs";
const source = readFileSync("dist/IDLE.OS-V0.3.2-Preview.html", "utf8");
async function visit(run) {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const p = await browser.newPage({ viewport: { width: 1920, height: 1080 } }),
      failures = [];
    p.setDefaultTimeout(12000);
    p.on("pageerror", (e) => failures.push(e.message));
    await p.addInitScript(() => {
      localStorage.setItem("idle.os.v3", "do not read or change");
      for (const method of ["getItem", "setItem", "removeItem", "clear"])
        Storage.prototype[method] = () => {
          throw new Error("Preview attempted persistent storage");
        };
    });
    await p.route("**/*", (r) => {
      if (r.request().url() === "http://localhost/")
        return r.fulfill({ body: source, contentType: "text/html" });
      failures.push(r.request().url());
      return r.abort();
    });
    await p.goto("http://localhost/");
    await p.locator(".cell").waitFor();
    await run(p);
    assert.deepEqual(failures, []);
  } finally {
    await browser.close();
  }
}
test("interactive isolated widgets, real production, charging, upgrades, local chat and focus", () =>
  visit(async (p) => {
    const button = (name) => p.getByRole("button", { name, exact: true });
    const text = (sel) => p.locator(sel).innerText();
    await p.getByTitle("暫停運算").click();
    const reading = await text(".reading strong");
    await button("儲能").click();
    assert.equal(await text(".reserveValue strong"), "280");
    await button("釋放").click();
    assert.equal(await text(".reserveValue strong"), "180");
    await button("點擊充能").click();
    await p.locator(".cell .raise").click();
    await p.getByText("Lv. 8").first().waitFor();
    await p.locator(".ex-core .spark").first().waitFor({ state: "attached" });
    assert.equal(await p.getByTestId("core").getAttribute("data-mk"), "3");
    await p.locator(".cpuFace .raise").click();
    await p.locator(".storeFace .raise").click();
    await p.getByText("Lv. 6").waitFor();
    await button("跟小芽打招呼").click();
    await p.locator(".pet .sprout.happy .bob").waitFor();
    await p.getByLabel("和小芽聊聊").fill("花");
    await p.getByTitle("送出").click();
    assert.match(await text(".speech"), /結晶/);
    assert.equal(await text(".reading strong"), reading);
    await p.getByTitle("恢復運算").click();
    await p.waitForFunction(
      (r) => document.querySelector(".reading strong").textContent !== r,
      reading,
    );
    await p.getByLabel("專注時長").selectOption("1");
    assert.equal(await text(".minutes strong"), "01:00");
    await button("開始專注").click();
    await p.waitForFunction(
      () => document.querySelector(".minutes strong").textContent !== "01:00",
    );
    await button("暫停專注").click();
    await p.getByTitle("重設計時").click();
    assert.equal(await text(".minutes strong"), "01:00");
    await button("重設試玩").click();
    assert.equal(await text(".cell h2 small"), "Lv. 7");
    assert.equal(await p.evaluate(() => localStorage["idle.os.v3"]), "do not read or change");
  }));
async function checkBounds(p, desktop = false) {
  await p.waitForTimeout(320);
  const problems = await p.evaluate((shouldFit) => {
    const issues = [],
      slots = [...document.querySelectorAll(".ex")].map((el) => el.getBoundingClientRect());
    if (slots.length !== 6) issues.push("missing");
    const inside = (box, b) =>
      b.x >= box.x - 2 &&
      b.right <= box.right + 2 &&
      b.y >= box.y - 2 &&
      b.bottom <= box.bottom + 2;
    for (const [i, e] of [...document.querySelectorAll(".ex")].entries()) {
      const r = slots[i];
      if (r.x < 0 || r.right > innerWidth + 1 || (shouldFit && r.bottom > innerHeight))
        issues.push(e.className + " viewport");
      if (
        slots.some(
          (s, j) =>
            i !== j && s.left < r.right && s.right > r.left && s.top < r.bottom && s.bottom > r.top,
        )
      )
        issues.push(e.className + " collision");
      for (const a of e.querySelectorAll("button,input,select,strong,.speech,h2")) {
        const b = a.getBoundingClientRect();
        if (
          !inside(r, b) ||
          (a.scrollWidth > a.clientWidth + 3 && a.clientWidth > 0 && a.localName !== "input")
        )
          issues.push([a.outerHTML.slice(0, 50), b.width, a.scrollWidth]);
      }
    }
    return issues;
  }, desktop);
  assert.deepEqual(problems, []);
}
test("six whole-widget ranks, scaling, responsive sizes and motion preference", () =>
  visit(async (p) => {
    const boxes = () =>
      p.locator(".ex").evaluateAll((nodes) => nodes.map((el) => [el.clientWidth, el.clientHeight]));
    const before = await boxes();
    for (const n of [1, 2, 3, 4, 5, 6]) {
      await p.locator(".stages button").nth(n).click();
      assert.equal(await p.locator('[data-mk="' + n + '"]').count(), 6);
      assert.deepEqual(await boxes(), before);
    }
    await p.getByTitle("減少動態效果").click();
    assert.equal(
      await p.locator(".bob").evaluate((el) => getComputedStyle(el).animationName),
      "none",
    );
    for (const scale of [75, 85, 100, 115, 125]) {
      await p.getByLabel("介面縮放").selectOption(String(scale));
      await checkBounds(p, true);
    }
    for (const width of [1280, 960, 790, 520, 375, 320]) {
      await p.setViewportSize({ width, height: 920 });
      await checkBounds(p);
    }
  }));
async function drag(p, target, dx, dy) {
  const b = await target.boundingBox();
  const x = b.x + b.width / 2,
    y = b.y + b.height / 2;
  await p.mouse.move(x, y);
  await p.mouse.down();
  await p.mouse.move(x + dx, y + dy, { steps: 15 });
  await p.mouse.up();
  await p.waitForTimeout(420);
}
test("drag, shrink, grow, hide and restore at non-default zoom", () =>
  visit(async (p) => {
    await p.getByLabel("介面縮放").selectOption("85");
    await p.getByRole("button", { name: "編輯佈局" }).click();
    const cell = p.getByTestId("core"),
      handle = cell.locator("..").locator(".react-resizable-handle");
    const start = await cell.boundingBox();
    await drag(p, handle, -76, -76);
    assert((await cell.boundingBox()).width < start.width - 40);
    await drag(p, cell.locator(".cover"), 76, 0);
    assert((await cell.boundingBox()).x > start.x + 40);
    await p.getByTitle("隱藏小芽").click();
    assert.equal(await p.locator(".ex").count(), 5);
    await p.getByText("＋ 小芽").click();
    assert.equal(await p.locator(".ex").count(), 6);
    await p.getByText("完成", { exact: true }).click();
    await checkBounds(p);
    await p.getByText("編輯佈局").click();
    await p.getByText("自動排列").click();
    await p.waitForTimeout(450);
    const clock = p.getByTestId("clock"),
      h = (await clock.boundingBox()).height;
    await drag(p, clock.locator("..").locator(".react-resizable-handle"), 0, 76);
    assert((await clock.boundingBox()).height > h + 40);
    await p.getByText("完成", { exact: true }).click();
    await checkBounds(p);
  }));

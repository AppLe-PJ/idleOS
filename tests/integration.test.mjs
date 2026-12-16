import { chromium } from "playwright";
import assert from "node:assert/strict";
import test from "node:test";
const path = "dist/IDLE.OS.html",
  art = "dist/IDLE.OS-Art.html",
  key = "idle.os.v3";
async function visit(entry, run) {
  const b = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
  });
  try {
    const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.setDefaultTimeout(9000);
    await p.route("**/*", (r) => r.fulfill({ path: entry, contentType: "text/html" }));
    if (entry === art)
      await p.addInitScript((k) => {
        localStorage.setItem(k, "untouched");
        const get = Storage.prototype.getItem;
        window.accessed = false;
        Storage.prototype.getItem = function (name) {
          window.accessed = true;
          return get.call(this, name);
        };
      }, key);
    if (entry.startsWith("releases/")) await p.clock.setFixedTime(new Date(2026, 1, 1, 12));
    await p.goto("http://localhost/");
    await run(
      p,
      async () => p.evaluate((k) => JSON.parse(localStorage[k]), key),
      async () => {
        entry = path;
        await p.reload();
      },
    );
    assert.deepEqual(errors, []);
  } finally {
    await b.close();
  }
}
async function bounds(p) {
  await p.waitForTimeout(330);
  const errors = await p.locator(".ex").evaluateAll((cards) =>
    cards.flatMap((card) => {
      const r = card.getBoundingClientRect();
      const issues = [];
      if (r.x < 0 || r.right > innerWidth + 1) issues.push("viewport");
      for (const el of card.querySelectorAll(
        "button:not(.skinButton),input,select,strong,.speech,h2",
      )) {
        const b = el.getBoundingClientRect();
        if (
          b.width &&
          (b.left < r.left - 3 ||
            b.right > r.right + 3 ||
            b.top < r.top - 3 ||
            b.bottom > r.bottom + 3 ||
            (el.scrollWidth > el.clientWidth + 4 && el.localName !== "input"))
        )
          issues.push([el.className, el.innerText, b.width, el.scrollWidth]);
      }
      return issues.length ? [[card.className, issues]] : [];
    }),
  );
  assert.deepEqual(errors, []);
}
for (const version of ["0.3", "0.3.1", "0.3.2", "0.4.0"])
  test("migrate actual " + version + " HTML with both slots", () =>
    visit(
      ["0.3.2", "0.4.0"].includes(version)
        ? "releases/" + version + "/IDLE.OS.html"
        : "releases/IDLE.OS-V" + version + ".html",
      async (p, read, reload) => {
        await p.getByTestId("core").getByText("升級").click();
        await p.getByTitle("偏好設定").click();
        await p.getByText("薄荷", { exact: true }).click();
        await p.getByText("開發者模式").click();
        await p.getByText("進入測試存檔").click();
        await p.getByText(/展示全部/).click();
        const old = await read();
        await reload();
        await p.locator(".ex-core").waitFor();
        await p.getByTitle("暫停運算").click();
        const saved = await read();
        assert.deepEqual(
          await p.evaluate(
            (v) =>
              JSON.parse(
                localStorage[v === "0.4.0" ? "idle.os.before-qol" : "idle.os.before-desktop"],
              ),
            version,
          ),
          old,
        );
        assert.equal(saved.main.game.core, 2);
        assert.equal(saved.sound.hue, 159);
        assert.deepEqual(saved.lab.game, {
          overflow: false,
          recovered: 0,
          surplus: 0,
          ...old.lab.game,
        });
        assert.deepEqual(saved.main.boards, old.main.boards);
      },
    ),
  );
test("art room: 22 surfaces, 6 ranks, 3 sizes, interaction without storage", () =>
  visit(art, async (p) => {
    await p.locator(".ex-core").waitFor();
    await p.getByTitle("點擊充能").click();
    await p.getByTitle("暫停運算").click();
    await p.getByTitle("恢復運算").waitFor();
    for (const size of [0, 1, 2]) {
      await p.getByLabel("檢閱尺寸").selectOption(String(size));
      for (let i = 1; i <= 6; i++) {
        await p.getByLabel("檢閱階段").selectOption(String(i));
        assert.equal(await p.locator('.ex[data-mk="' + i + '"]').count(), 22);
        await bounds(p);
      }
    }
    await p.getByLabel("檢閱元件").selectOption("companion");
    assert.equal(await p.locator(".ex-companion .sprout").count(), 6);
    assert.equal(await p.locator(".ripples").count(), 2);
    assert.deepEqual(await p.evaluate((k) => [localStorage[k], window.accessed], key), [
      "untouched",
      false,
    ]);
  }));
test("locked preview, independent outfits, automatic highest and reload", () =>
  visit(path, async (p, read) => {
    const open = async () => {
      await p.locator(".ex-clock .skinButton").click();
      await p.locator(".wardrobe").waitFor();
    };
    await open();
    await p.getByTitle("Transcendence").click();
    assert(await p.getByText("套用外觀").isDisabled());
    assert.equal(await p.locator('.swatch [data-mk="6"]').count(), 1);
    await p.keyboard.press("Escape");
    // Start one point below an unlock, then check rapid interactions across a reload.
    await p.getByTitle("暫停運算").click();
    await p.addInitScript((k) => {
      if (sessionStorage.seeded) return;
      sessionStorage.seeded = "true";
      const s = JSON.parse(localStorage[k]);
      s.main.game.bond = 4;
      localStorage[k] = JSON.stringify(s);
    }, key);
    await p.reload();
    for (let i = 0; i < 5; i++) await p.getByTitle("跟小芽打招呼").click();
    await open();
    await p.getByTitle("Origin").click();
    await p.getByText("套用外觀").click();
    await p.reload();
    await p.locator('.ex-clock[data-mk="1"]').waitFor();
    await p.locator('.ex-companion[data-mk="2"]').waitFor();
    assert.equal((await read()).main.game.collection.companion, 2);
    await open();
    await p.getByText("跟隨最高階").click();
    await p.keyboard.press("Escape");
    await p.locator('.ex-clock[data-mk="2"]').waitFor();
    assert.equal((await read()).main.game.bond, 5);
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
test("themes, scales, board edits and optional shortcuts", () =>
  visit(path, async (p, read) => {
    for (const [theme, scale] of [
      ["薄荷", 75],
      ["杏桃", 100],
      ["暮紫", 125],
      ["瓷白", 100],
    ]) {
      await p.getByTitle("偏好設定").click();
      await p.getByText(theme, { exact: true }).click();
      await p
        .locator("dialog")
        .getByText(scale + "%", { exact: true })
        .first()
        .click();
      await p.keyboard.press("Escape");
      await bounds(p);
    }
    await p.getByTitle("編輯佈局").click();
    const core = p.getByTestId("core");
    const initial = await core.boundingBox();
    await drag(p, core.locator("..").locator(".react-resizable-handle"), -78, -78);
    assert((await core.boundingBox()).width < initial.width - 40);
    await drag(p, core.locator(".cover"), 78, 0);
    assert((await core.boundingBox()).x > initial.x + 40);
    await p.getByTitle("編輯佈局").click();
    await p.getByTitle("元件庫").click();
    for (const id of ["自動化", "時鐘", "系統重構"])
      await p
        .locator("dialog .row")
        .filter({ has: p.getByText(id, { exact: true }) })
        .getByText("加入")
        .click();
    await p.reload();
    await p.locator(".ex-rebuild .satFace").click();
    await p.getByText("預覽重構").waitFor();
    await p.keyboard.press("Escape");
    await p.locator(".ex-auto .satFace").click();
    await p.getByRole("dialog", { name: "生產調度" }).waitFor();
    await p.keyboard.press("Escape");
    await p.locator(".ex-time .timeFace").click();
    await p.getByRole("dialog", { name: "番茄鐘" }).waitFor();
    const state = (await read()).main.boards.full;
    const item = state.layouts.living16.find((o) => o.i === "core");
    assert.deepEqual([item.x, item.w, item.h], [1, 3, 3]);
  }));
test("desktop fits the two default surfaces at 125% and honors motion off", () =>
  visit(path, async (p, read) => {
    await p.getByTitle("偏好設定").click();
    await p.locator("dialog").getByText("125%", { exact: true }).first().click();
    await p.getByRole("button", { name: "輕量", exact: true }).click();
    assert.equal((await read()).sound.lightMotion, true);
    await p.getByRole("button", { name: "關閉", exact: true }).click();
    await p.keyboard.press("Escape");
    await p.getByTitle("桌面模式").click();
    await p.setViewportSize({ width: 320, height: 614 });
    await bounds(p);
    assert(
      await p
        .locator(".ex-companion")
        .evaluate((el) => el.getBoundingClientRect().bottom <= innerHeight),
    );
    assert.equal(
      await p
        .locator(".ex")
        .evaluateAll((cards) => cards.flatMap((el) => el.getAnimations({ subtree: true })).length),
      0,
    );
    await p.reload();
    await p.locator(".desk.reduced .ex-core").waitFor();
  }));
test("invalid drops, arrow movement, undo, locks and hiding preserve independent grid cells", () =>
  visit(path, async (p) => {
    await p.getByTitle("編輯佈局").click();
    const core = p.getByTestId("core"),
      other = p.getByTestId("processor");
    const pause = () => p.waitForTimeout(420);
    const initial = await core.boundingBox(),
      neighbor = await other.boundingBox();
    await drag(p, core.locator(".cover"), neighbor.x - initial.x, 0);
    assert.deepEqual(await core.boundingBox(), initial);
    assert.deepEqual(await other.boundingBox(), neighbor);
    await drag(p, core.locator("..").locator(".react-resizable-handle"), -78, -78);
    const frame = core.locator("..");
    await frame.focus();
    await p.keyboard.press("ArrowRight");
    await pause();
    const moved = await core.boundingBox();
    assert(moved.x > initial.x);
    await p.getByRole("button", { name: "復原", exact: true }).click();
    await pause();
    assert.equal((await core.boundingBox()).x, initial.x);
    await p.getByRole("button", { name: "重做", exact: true }).click();
    await pause();
    assert.deepEqual(await core.boundingBox(), moved);
    await frame.locator(".gridLock").click();
    await frame.focus();
    await p.keyboard.press("ArrowLeft");
    await pause();
    assert.deepEqual(await core.boundingBox(), moved);
    await core.locator(".cover button").click();
    await pause();
    assert.deepEqual(await other.boundingBox(), neighbor);
    await p.getByRole("button", { name: "復原", exact: true }).click();
    await pause();
    assert.deepEqual(await core.boundingBox(), moved);
  }));
test("Dashboard previews both swapped footprints, commits only A and B and undoes as one edit", () =>
  visit(path, async (p) => {
    await p.getByTitle("編輯佈局").click();
    const boxes = () =>
      p
        .locator(".react-grid-item .ex")
        .evaluateAll((nodes) =>
          Object.fromEntries(
            nodes.map((el) => [el.dataset.testid, el.getBoundingClientRect().toJSON()]),
          ),
        );
    const before = await boxes(),
      a = before.core,
      b = before.companion;
    await p.mouse.move(a.x + 21, a.y + 25);
    await p.mouse.down();
    await p.mouse.move(b.x + 21, b.y + 25, { steps: 12 });
    assert.equal(await p.locator(".swapGhost").count(), 2);
    await p.mouse.up();
    await p.waitForTimeout(450);
    assert.deepEqual(await boxes(), { ...before, core: b, companion: a });
    await p.getByRole("button", { name: "復原", exact: true }).click();
    await p.waitForTimeout(450);
    assert.deepEqual(await boxes(), before);
  }));

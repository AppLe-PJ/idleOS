import assert from "node:assert/strict";
import test from "node:test";
import { shell } from "./shell.mjs";
test("one clock and one writer across two real tile documents, hidden host and silent mode", () =>
  shell(async ({ main, add, event, frame, calls, read, pulse, data }) => {
    await main.getByTitle("設定", { exact: true }).click();
    await main.getByText("桌面設定", { exact: true }).click();
    await main.getByRole("button", { name: "並行", exact: true }).click();
    const a = await add("core"),
      b = await add("companion");
    await a.getByTitle("點擊充能").click();
    await a.locator(".gainText").waitFor();
    await b.getByTitle("跟小芽打招呼").click();
    await pulse(10);
    await main.waitForTimeout(320);
    assert.equal(frame("core").game.energy, 102);
    assert.equal(frame("companion").game.energy, 102);
    assert.equal(frame("core").game.bond, 1);
    assert.equal(frame("core").game.taps, 1);
    await event({ kind: "close", label: "main" });
    await pulse(10);
    await main.waitForTimeout(200);
    assert.equal(data.screen.visible, false);
    assert.equal(frame("core").game.energy, 122);
    assert.equal(read().main.game.data, 30);
    const epoch = frame("core").epoch;
    await event({ kind: "close", label: "tile-core" });
    await main.waitForTimeout(150);
    await event({
      kind: "input",
      id: "core",
      body: { epoch, kind: "action", action: { type: "tap" } },
    });
    await pulse(15);
    await main.waitForTimeout(200);
    assert.equal(frame("companion").game.energy, 152);
    await event({ kind: "close", label: "main" });
    await pulse(15);
    await main.waitForTimeout(200);
    assert.equal(data.screen.items.length, 0);
    assert.equal(read().main.game.energy, 182);
    await event({ kind: "dashboard" });
    await main.locator(".ex-core").waitFor();
    assert.equal(calls.filter((x) => x.cmd === "read_state").length, 1);
  }));
test("edit, snap and restore lock, pin and pass-through, then recover and flush before exit", () =>
  shell(async ({ main, add, event, data, calls, read }) => {
    const button = (name) => main.getByRole("button", { name, exact: true });
    const tick = () => main.waitForTimeout(200);
    const surface = () => data.screen.items.find((i) => i.id === "core");
    await main.getByTitle("設定", { exact: true }).click();
    await main.getByText("桌面設定", { exact: true }).click();
    await button("並行").click();
    await tick();
    assert.equal(surface().layout.pin, false);
    const c = await add("core");
    await main.locator(".tileRows .row").first().locator("button.spacer").click();
    for (const name of ["置頂", "滑鼠穿透"]) await button(name).click();
    await main.getByLabel("編輯快捷鍵").selectOption("K");
    await button("桌面佈局").click();
    await main.locator(".tileRows .row").first().locator("button.spacer").click();
    await button("鎖定位置").click();
    await tick();
    assert.equal(surface().layout.pass, true);
    assert.equal(surface().layout.locked, true);
    assert.equal(surface().layout.pin, true);
    await event({ kind: "tray", action: "edit" });
    await c.locator(".tileGrip").waitFor();
    assert.equal(surface().layout.pass, false);
    assert.equal(surface().layout.locked, false);
    await c.locator(".tileGrip").click();
    await c.getByTitle("縮放元件").click();
    await tick();
    assert.deepEqual(
      calls.filter((x) => x.cmd === "gesture").map((x) => [x.label, x.args.resize]),
      [
        ["tile-core", false],
        ["tile-core", true],
      ],
    );
    await main.getByLabel("吸附方式").selectOption("grid");
    data.bounds = { x: 309, y: 126, w: 362, h: 330 };
    await event({ kind: "gesture", id: "core", resize: false });
    await main.waitForTimeout(420);
    assert.equal(surface().layout.x, 312);
    assert.equal(surface().layout.y, 128);
    assert.equal(surface().layout.w, 362);
    await button("完成編輯").click();
    await tick();
    assert.equal(surface().layout.pass, true);
    assert.equal(surface().layout.locked, true);
    assert.equal(read().os.key, "K");
    await event({ kind: "tray", action: "recover" });
    await tick();
    assert.equal(surface().layout.pass, false);
    await event({ kind: "tray", action: "hide" });
    await tick();
    assert.equal(data.screen.items.length, 0);
    await event({ kind: "tray", action: "show" });
    await tick();
    assert.equal(surface().layout.x, 312);
    await event({ kind: "tray", action: "quit" });
    await tick();
    assert.equal(calls.at(-1).cmd, "finish");
    assert.equal(data.writing, 0);
    assert.equal(calls.filter((c) => c.cmd === "startup" && c.args.enabled !== null).length, 0);
  }));
test("workspace lifecycle, DPI changes, sleep and display recovery", () =>
  shell(async ({ main, add, event, data, frame, read, pulse }) => {
    const btn = (name) => main.getByRole("button", { name, exact: true });
    const tick = () => main.waitForTimeout(240);
    const geometry = () => data.screen.items.find((i) => i.id === "companion").layout;
    const screenAt = (name, x, scaleFactor) => ({
      name,
      position: { x, y: 0 },
      size: { width: 1920, height: 1080 },
      scaleFactor,
      workArea: { position: { x, y: 0 }, size: { width: 1920, height: 1040 } },
    });
    await main.getByTitle("設定", { exact: true }).click();
    await main.getByText("桌面設定", { exact: true }).click();
    await btn("並行").click();
    const sprout = await add("companion");
    await btn("桌面佈局").click();
    const profile = main.getByLabel("工作空間", { exact: true });
    assert.equal(await profile.locator("option").count(), 6);
    await btn("複製").click();
    await main.getByLabel("配置名稱").fill("Studio");
    await btn("確認複製").click();
    await btn("桌面設定").click();
    await main.locator(".tileRows button.spacer").filter({ hasText: "小芽" }).click();
    await btn("顯示環境").click();
    await btn("睡眠").click();
    await sprout.locator(".bare .sprout.sleepy").waitFor();
    await btn("桌面佈局").click();
    await btn("重新命名").click();
    await main.getByLabel("配置名稱").fill("Studio 2");
    await btn("確認重新命名").click();
    await btn("桌面設定").click();
    await main.getByLabel("效能模式").selectOption("minimal");
    await tick();
    assert.equal(frame("companion").fps, 4);
    const normal = geometry().w;
    data.monitors = [screenAt("b", -1920, 1.25), screenAt("a", 0, 1)];
    await pulse(6);
    await tick();
    await btn("桌面佈局").click();
    await main.locator(".tileRows button.spacer").filter({ hasText: "小芽" }).click();
    await main.getByLabel("顯示器").selectOption("b");
    await tick();
    assert.equal(geometry().w, Math.round(normal * 1.25));
    assert(geometry().x < 0);
    data.monitors = [screenAt("b", 0, 1.5)];
    await pulse(6);
    await tick();
    assert.equal(geometry().w, Math.round(normal * 1.5));
    assert(geometry().x >= 0);
    data.monitors = [screenAt("a", 0, 1)];
    await pulse(6);
    await tick();
    assert.equal(geometry().w, normal);
    assert(geometry().x >= 0);
    await profile.selectOption("2");
    await tick();
    assert.equal(frame("companion").fps, 15);
    assert(!frame("companion").spec.bare);
    await profile.selectOption("6");
    await tick();
    assert(frame("companion").spec.sleep);
    assert.equal(read().main.desktop.profiles[6].name, "Studio 2");
    assert.equal(read().lab.desktop.profiles.length, 6);
    await btn("刪除").click();
    await btn("確認刪除").click();
    await tick();
    assert.equal(read().main.desktop.profiles.length, 6);
    assert.equal(read().main.game.energy, 116);
    await event({ kind: "tray", action: "gaming" });
    await tick();
    assert.equal(data.screen.visible, false);
    assert.equal(data.screen.items.length, 0);
    await pulse(20);
    await tick();
    assert.equal(read().main.game.energy, 156);
  }));
test("24 simulated hours in Silent advance without widget updates or hardware polling", () =>
  shell(async ({ main, event, calls, read, data }) => {
    await event({ kind: "tray", action: "gaming" });
    await main.waitForTimeout(250);
    const count = calls.length;
    // Advance the real game function in short steps, sampling persistence every 15 seconds.
    for (let i = 0; i < 24; i++) {
      await main.evaluate(() => {
        for (let j = 0; j < 240; j++) {
          window.now += 15000;
          window.__idleReceive({ kind: "pulse" });
        }
      });
      const expected = 1750000000000 + (i + 1) * 3600000;
      for (let j = 0; j < 100 && read().main.game.at !== expected; j++)
        await main.waitForTimeout(20);
      assert.equal(read().main.game.at, expected);
    }
    await main.waitForTimeout(100);
    assert.equal(
      calls.slice(count).filter((x) => ["metrics", "sync_windows"].includes(x.cmd)).length,
      0,
    );
    assert.equal(read().main.game.at, 1750000000000 + 86400000);
    assert.equal(read().main.game.energy, 500);
    assert.equal(read().main.game.data, 200);
  }));
test("restore desktop profile on restart and keep the host open on a failed exit save", async () => {
  let snapshot;
  await shell(async ({ main, data, event, calls }) => {
    await event({ kind: "tray", action: "edit" });
    await main.locator(".tileRows .row").first().locator("button.spacer").click();
    await main.getByRole("button", { name: "桌面設定", exact: true }).click();
    await main.locator(".tileRows .row").first().locator("button.spacer").click();
    await main.getByLabel("不透明度", { exact: true }).fill("65");
    data.bounds = { x: 900, y: 480, w: 332, h: 338 };
    await event({ kind: "gesture", id: "core", resize: false });
    await main.waitForTimeout(500);
    await main.getByRole("button", { name: "桌面", exact: true }).click();
    await main.getByText("進入桌面", { exact: true }).click();
    await main.waitForTimeout(300);
    data.failSave = true;
    await event({ kind: "tray", action: "quit" });
    await main.getByText("無法存檔 · 點此重試", { exact: true }).waitFor();
    assert(!calls.some((c) => c.cmd === "finish"));
    snapshot = data.save;
  });
  await shell(async ({ main, data, add, frame }) => {
    const core = await add("core");
    assert.equal(data.screen.visible, false);
    assert.equal(data.screen.items[0].layout.w, 332);
    assert.equal(data.screen.items[0].layout.y, 480);
    assert.equal(frame("core").spec.opacity, 65);
    assert.equal(await core.locator(".tile").evaluate((x) => x.style.opacity), "0.65");
    await core.getByTitle("點擊充能").click();
    await main.waitForTimeout(200);
    assert.equal(frame("core").game.taps, 1);
  }, snapshot);
});

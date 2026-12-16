import assert from "node:assert/strict";
import test from "node:test";
import { shell } from "./shell.mjs";
test("smart hysteresis, free, Alt, grid and repeated resizes only affect the target", () =>
  shell(async ({ main, event, data, add, read, frame, pulse }) => {
    const tick = () => main.waitForTimeout(190),
      btn = (name) => main.getByRole("button", { name, exact: true });
    const target = (id = "core") => data.screen.items.find((t) => t.id === id).layout;
    await event({ kind: "tray", action: "edit" });
    await tick();
    const p = await add("core");
    const snap = main.getByLabel("吸附方式");
    assert.equal(await snap.inputValue(), "smart");
    const before = target("companion");
    const unchanged = () => assert.deepEqual(target("companion"), before);
    const drag = async (x, y, w = 306, h = 306, resize = false, alt = false) => {
      data.bounds = { x, y, w, h, alt };
      await event({ kind: "gesture", id: "core", resize });
      await tick();
      unchanged();
    };
    data.bounds = { x: before.x - 4, y: 242, w: 306, h: 306, held: true };
    await event({ kind: "gesture", id: "core", resize: false });
    await tick();
    assert.equal(data.shades[0].x, before.x);
    assert.equal(target().x, 16);
    data.bounds.x = before.x - 10;
    await tick();
    assert.equal(data.shades[0].x, before.x);
    data.bounds.x = before.x - 14;
    await tick();
    assert.equal(data.shades[0].x, before.x - 14);
    data.bounds.held = false;
    await tick();
    assert.equal(target().x, before.x - 14);
    // Use the outer edge here. The center of a peer now requests an exchange.
    await drag(1611, 2);
    assert.equal(target().x, 1614);
    assert.equal(target().y, 0);
    await drag(before.x + 3, 2, 306, 306, false, true);
    assert.equal(target().x, before.x + 3);
    assert.equal(target().y, 2);
    await drag(805, 390);
    assert.equal(target().x, 807);
    await snap.selectOption("free");
    await drag(805, 390);
    assert.equal(target().x, 805);
    await btn("記住配置").click();
    await snap.selectOption("grid");
    await drag(891, 415);
    assert.equal(target().x, 888);
    assert.equal(target().y, 416);
    for (let i = 0; i < 6; i++) await drag(888, 416, 310 + i * 8, 263 + i * 8, true);
    assert.equal(target().w, 352);
    await btn("復原").click();
    await tick();
    assert.equal(target().w, 344);
    await btn("重做").click();
    await tick();
    assert.equal(target().w, 352);
    await btn("還原配置").click();
    await tick();
    assert.equal(target().x, 805);
    assert.equal(target().w, 306);
    await p.locator(".tile").focus();
    await p.keyboard.press("ArrowLeft");
    await tick();
    assert.equal(target().x, 804);
    const profile = main.getByLabel("工作空間", { exact: true });
    for (const index of [2, 5, 3, 5]) {
      await profile.selectOption("" + index);
      await tick();
      if (index === 5) {
        assert.equal(target().x, 804);
        unchanged();
      }
    }
    await main.getByRole("switch", { name: "處理器", exact: true }).click();
    await tick();
    unchanged();
    await main.getByRole("switch", { name: "處理器", exact: true }).click();
    await tick();
    unchanged();
    await pulse(120);
    await tick();
    unchanged();
    assert.equal(read().main.desktop.profiles[5].tiles.core.x, 804);
  }));
test("recovery hotkey registration conflict and pass-through rescue", () =>
  shell(async ({ main, data, event, read }) => {
    const tick = () => main.waitForTimeout(230);
    await event({ kind: "tray", action: "edit" });
    await main.getByRole("button", { name: "桌面設定", exact: true }).click();
    data.failBinding = true;
    await main.getByLabel("返回快捷鍵").selectOption("E");
    await main.getByRole("alert").waitFor();
    await main.locator(".tileRows .row").first().locator("button.spacer").click();
    await main.getByRole("button", { name: "滑鼠穿透", exact: true }).click();
    await main.getByTitle("關閉面板").click();
    await tick();
    assert(data.screen.items[0].layout.pass);
    await event({ kind: "dashboard", recover: true });
    await tick();
    assert.equal(read().main.desktop.mode, "dashboard");
    assert.equal(read().os.homeKey, "I");
    await event({ kind: "tray", action: "show" });
    await tick();
    assert.equal(data.screen.items[0].layout.pass, false);
  }));
test("mixed DPI physical coordinates, unplug, replug, skin and saved growth survive restart", async () => {
  let snapshot;
  const display = (name, left, scale) => ({
    name,
    position: { x: left, y: 0 },
    size: { width: 1920, height: 1080 },
    workArea: { position: { x: left, y: 0 }, size: { width: 1920, height: 1040 } },
    scaleFactor: scale,
  });
  await shell(async ({ main, data, event, add, read, pulse, frame }) => {
    const tick = () => main.waitForTimeout(260);
    await event({ kind: "tray", action: "edit" });
    await tick();
    await main.getByRole("button", { name: "桌面設定", exact: true }).click();
    const form = main.locator(".tileRows button.spacer").filter({ hasText: "小芽" });
    await form.click();
    await main.getByLabel("小芽外觀", { exact: true }).selectOption("1");
    await event({ kind: "tray", action: "edit" });
    await main.getByLabel("吸附方式").selectOption("free");
    await tick();
    for (const scale of [1, 1.25, 1.5]) {
      data.monitors = [display("a", 0, 1), display("b", -1920, scale)];
      await pulse(6);
      await tick();
      data.bounds = { x: -1457, y: 239, w: Math.round(306 * scale), h: Math.round(306 * scale) };
      await event({ kind: "gesture", id: "companion", resize: false });
      await tick();
      const layout = data.screen.items.find((s) => s.id === "companion").layout;
      assert.equal(layout.x, -1457);
      assert.equal(layout.y, 239);
      assert.equal(layout.w, data.bounds.w);
      assert.equal(data.screen.items[0].layout.x, 16);
    }
    data.monitors = [display("a", 0, 1)];
    await pulse(6);
    await tick();
    const b = data.screen.items.find((s) => s.id === "companion").layout;
    assert(b.x >= 0 && b.y >= 0 && b.x + b.w <= 1920 && b.y + b.h <= 1040);
    await main.getByRole("button", { name: "完成編輯", exact: true }).click();
    await tick();
    const pet = await add("companion");
    await pet.getByTitle("跟小芽打招呼").click();
    await tick();
    assert.equal(frame("companion").game.bond, 1);
    assert.equal(read().main.desktop.profiles[5].tiles.companion.monitor, "b");
    snapshot = data.save;
  });
  await shell(async ({ main, event, add, pulse, data, frame, read }) => {
    data.monitors = [display("b", -1920, 1.5), display("a", 0, 1)];
    await pulse(8);
    await main.waitForTimeout(300);
    const l = data.screen.items.find((s) => s.id === "companion").layout;
    assert.equal(l.x, -1457);
    assert.equal(l.y, 239);
    const pet = await add("companion");
    await pet.getByTitle("跟小芽打招呼").click();
    await main.waitForTimeout(240);
    assert.equal(frame("companion").spec.skin, 1);
    assert.equal(frame("companion").game.bond, 1);
    assert.equal(read().main.game.care.pet, 1);
  }, snapshot);
});

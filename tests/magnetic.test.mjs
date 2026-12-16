import { shell } from "./shell.mjs";
import test from "node:test";
import assert from "node:assert/strict";
test("right dock, group movement, detachment, snap, swap and restart", async () => {
  let snapshot;
  await shell(async ({ main, add, event, data, read, frame, calls }) => {
    const wait = () => main.waitForTimeout(210);
    const rect = (id) => data.screen.items.find((i) => i.id === id).layout;
    const move = async (id, x, y, flags = {}) => {
      data.bounds = { ...rect(id), x, y, ...flags };
      await event({ kind: "gesture", id, resize: false, group: id.startsWith("bar") });
      await wait();
    };
    await main.getByTitle("切換至桌面").click();
    await wait();
    const core = await add("core"),
      bar = await add("barcore"),
      sprout = await add("companion");
    const group = () => read().main.desktop.profiles[5].tiles;
    assert(rect("core").x > 1500);
    assert.equal(rect("companion").y - rect("core").y, 314);
    await sprout.getByTitle("跟小芽打招呼").click();
    assert(!calls.some((c) => c.cmd === "gesture"));
    await bar.getByText("鎖定", { exact: true }).click();
    await wait();
    assert(rect("core").locked && rect("companion").locked);
    await bar.getByText("解鎖").click();
    await wait();
    await move("barcore", 850, 160, { held: true });
    assert.equal(rect("core").x, 850);
    assert.notEqual(group().core.x, 850);
    data.bounds.held = false;
    await wait();
    assert.equal(group().core.x, 850);
    assert.equal(group().companion.dy, 314);
    await move("core", 852, 202);
    assert.equal(group().core.x, 850);
    const other = rect("companion");
    await move("core", 100, 100);
    assert.equal(group().core.group, null);
    assert.deepEqual(rect("companion"), other);
    await move("core", 544, 510, { alt: true });
    assert.equal(group().core.x, 544);
    await move("core", 537, 513, { held: true });
    assert.equal(data.shades[0].x, 536);
    assert.equal(data.shades[0].y, 514);
    assert.equal(data.shades[5].x, 850);
    assert.equal(group().core.group, null);
    data.bounds.held = false;
    await wait();
    assert.equal(group().core.x, 536);
    assert.equal(group().core.y, 514);
    assert(group().core.group && group().core.group === group().companion.group);
    await move("core", 850, 514, { held: true });
    assert.equal(data.shades[0].x, 850);
    assert.equal(data.shades[0].w, 306);
    data.bounds.held = false;
    await wait();
    assert.equal(group().core.x, 850);
    assert.equal(group().companion.x, 536);
    snapshot = data.save;
    await bar.getByTitle("返回主介面").click();
    await wait();
    assert(data.screen.visible);
  });
  await shell(async ({ main, data, read, frame }) => {
    await main.waitForTimeout(250);
    assert.equal(frame("core").spec.x, 850);
    assert.equal(frame("core").spec.dx, 314);
    assert.equal(frame("companion").spec.dx, 0);
    assert(data.screen.items.some((s) => s.id === "barcore"));
  }, snapshot);
});
test("unequal swap rejected when it would hit a third tile; blank group drag preserves gaps", () =>
  shell(async ({ main, event, data, read, frame }) => {
    const tick = () => main.waitForTimeout(230);
    await main.getByTitle("切換至桌面").click();
    await tick();
    await event({ kind: "tray", action: "edit" });
    await main.getByRole("switch", { name: "處理器", exact: true }).click();
    await tick();
    const layout = (id) => data.screen.items.find((i) => i.id === id).layout;
    async function drag(id, x, y, group = false, held = false, alt = true) {
      data.bounds = { ...layout(id), x, y, alt, held };
      await event({ kind: "gesture", id, group, resize: false });
      await tick();
    }
    await drag("core", 100, 100);
    await drag("processor", 600, 100);
    await drag("companion", 600, 345);
    const before = read().main.desktop.profiles[5].tiles;
    await drag("core", 600, 100, false, true, false);
    assert.equal(data.shades[0].x, 100);
    assert.equal(data.shades[5].x, 600);
    data.bounds.held = false;
    await tick();
    assert.deepEqual(read().main.desktop.profiles[5].tiles, before);
    await drag("companion", 606, 342, false, false, false);
    assert.equal(layout("companion").y, 336);
    await drag("processor", 700, 180, true);
    assert.equal(layout("companion").y, 416);
    assert.equal(layout("companion").x, 700);
    assert.equal(layout("core").x, 100);
  }));
test("native stream moves group from face, isolates handle, latches 32/44 and skips snapshot IPC", () =>
  shell(async ({ main, event, add, calls, data, read }) => {
    await main.getByTitle("切換至桌面").click();
    await main.waitForTimeout(220);
    const c = await add("core");
    await main.waitForTimeout(200);
    await c.locator(".tile").click({ position: { x: 5, y: 22 } });
    await c.locator(".tileHandle").click();
    await c.getByTitle("點擊充能").click();
    await main.waitForTimeout(250);
    assert.deepEqual(
      calls.filter((row) => row.cmd === "gesture").map((row) => row.args.group),
      [true, false],
    );
    const start = calls.length;
    const begin = (token, group) =>
      event({ kind: "gesture", id: "core", token, group, resize: false });
    const motion = (token, x, y, held = true) =>
      event({
        kind: "motion",
        id: "core",
        token,
        bounds: { x, y, w: 306, h: 306, held, alt: false },
      });
    await begin(1, true);
    for (let i = 0; i < 60; i++) await motion(1, 1300 - i * 5, 60);
    await main.waitForTimeout(80);
    const traffic = calls.slice(start);
    assert.equal(
      traffic.filter((x) => ["measure_tile", "sync_windows", "write_state"].includes(x.cmd)).length,
      0,
    );
    assert.equal(traffic.filter((x) => x.cmd === "drag_frame").length, 60);
    assert.equal(data.screen.items.find((i) => i.id === "companion").layout.x, 1005);
    await motion(1, 1005, 60, false);
    await main.waitForTimeout(200);
    await begin(2, false);
    const check = async (x, preview) => {
      await motion(2, x, 374);
      await main.waitForTimeout(70);
      assert.equal(data.shades[0].x, preview);
    };
    await check(658, 658);
    await check(659, 691);
    await check(647, 691);
    await check(646, 646);
    await check(663, 691);
    await motion(2, 664, 374, false);
    await main.waitForTimeout(250);
    assert.equal(data.shades.length, 0);
    const tiles = read().main.desktop.profiles[5].tiles;
    assert.equal(tiles.core.x, 691);
    assert(tiles.core.group && tiles.core.group === tiles.companion.group);
    await event({ kind: "tray", action: "toggle" });
    await main.waitForTimeout(180);
    assert.equal(data.screen.items.length, 0);
  }));

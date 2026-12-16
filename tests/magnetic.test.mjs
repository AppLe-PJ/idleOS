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
    assert.match(frame("core").guide.label, /加入/);
    assert.equal(group().core.group, null);
    data.bounds.held = false;
    await wait();
    assert.equal(group().core.x, 536);
    assert.equal(group().core.y, 514);
    assert(group().core.group && group().core.group === group().companion.group);
    await move("core", 850, 514, { held: true });
    assert.match(frame("core").guide.label, /交換/);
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
    assert.match(frame("core").guide.label, /空間不足/);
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

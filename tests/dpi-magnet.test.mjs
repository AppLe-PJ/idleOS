import { shell } from "./shell.mjs";
import test from "node:test";
import assert from "node:assert/strict";

test("magnet thresholds use physical previews at 125% and 150% DPI", () =>
  shell(async ({ main, event, data, pulse, read }) => {
    await main.getByTitle("切換至桌面").click();
    const wait = () => main.waitForTimeout(260);
    await wait();
    for (const scale of [1.25, 1.5]) {
      const size = { width: Math.round(1920 * scale), height: Math.round(1080 * scale) };
      const position = { x: 0, y: 0 };
      data.monitors = [
        { name: "a", position, size, scaleFactor: scale, workArea: { position, size } },
      ];
      await pulse(6);
      await wait();
      const layout = (id) => data.screen.items.find((i) => i.id === id).layout;
      const peer = layout("companion"),
        { w, h } = layout("core");
      const edge = peer.x - w - 8 * scale;
      const token = scale * 100;
      await event({ kind: "gesture", id: "core", resize: false, token });
      const move = async (offset, held = true) => {
        await event({
          kind: "motion",
          id: "core",
          token,
          bounds: { x: edge - offset, y: peer.y, w, h, held, alt: false },
        });
        await main.waitForTimeout(90);
      };
      await move(32 * scale + 1);
      assert.equal(data.shades[0].x, edge - 32 * scale - 1);
      await move(32 * scale);
      assert.equal(data.shades[0].x, edge);
      await move(44 * scale);
      assert.equal(data.shades[0].x, edge);
      await move(44 * scale + 1);
      assert.equal(data.shades[0].x, edge - 44 * scale - 1);
      await move(20);
      await move(21, false);
      await wait();
      assert.equal(layout("core").x, edge);
      const tiles = read().main.desktop.profiles[5].tiles;
      assert(tiles.core.group && tiles.core.group === tiles.companion.group);
    }
  }));

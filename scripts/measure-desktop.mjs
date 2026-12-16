// Linux Chromium proxy for WebView cost. Not a Windows or physical GPU benchmark.
import { shell } from "../tests/shell.mjs";
import { model } from "../tests/model.mjs";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const ids = [
  "companion",
  "core",
  "processor",
  "storage",
  "research",
  "capacitor",
  "clock",
  "task",
  "mixer",
  "signal",
  "note",
  "launcher",
  "time",
  "auto",
  "rebuild",
  "amplifier",
  "synth",
  "monitor",
  "pulse",
  "sorter",
  "recycler",
  "mirror",
];
const repeatSilent = process.argv.includes("--repeat-silent");
for (const count of repeatSilent ? [22] : [0, 1, 6, 22]) {
  const enabled = ids.slice(0, count);
  const board = { visible: ids.slice(0, 10), layouts: {} };
  const slot = {
    game: {
      ...model.fresh(1750000000000),
      tech: Array.from({ length: 120 }, (_, i) => i),
      core: 7,
      processor: 7,
      storage: 5,
      bond: 22,
      flower: 2,
      blooms: 4,
      charge: 100,
      energy: 500,
      data: 300,
    },
    boards: { desk: board, full: board },
    tools: { tasks: [], note: "" },
    desktop: {
      mode: count ? "desktop" : "silent",
      hideCenter: true,
      active: 0,
      profiles: [{ name: "bench", builtin: true, enabled, performance: "quality", tiles: {} }],
    },
  };
  const initial = {
    os: { seendesktop: true },
    main: slot,
    lab: slot,
    version: 3,
    mode: "full",
    sound: { events: false },
    power: "normal",
  };
  await shell(async ({ main, add, browser, data, pulse, event }) => {
    const system = await browser.newBrowserCDPSession();
    const gpu = (await system.send("SystemInfo.getInfo")).gpu;
    if (!count)
      console.log(
        browser.version(),
        gpu.auxAttributes.glRenderer,
        gpu.featureStatus.gpu_compositing,
      );
    async function sample() {
      const info = (await system.send("SystemInfo.getProcessInfo")).processInfo;
      let cpu = 0,
        gpuCpu = 0,
        rss = 0;
      for (const x of info) {
        if (x.type.toLowerCase() === "gpu") gpuCpu += x.cpuTime;
        if (x.type !== "renderer") continue;
        cpu += x.cpuTime;
        rss += +readFileSync("/proc/" + x.id + "/status", "utf8").match(/VmRSS:\s+(\d+)/)[1] / 1024;
      }
      return { cpu, gpuCpu, rss, time: performance.now() / 1000 };
    }
    await main.waitForTimeout(200);
    assert.equal(data.screen.items.length, count);
    for (const id of enabled) {
      const page = await add(id);
      const bounds = await page.getByTestId(id).boundingBox();
      assert(bounds?.width > 30 && bounds?.height > 30, id);
      assert(
        await page.evaluate(() =>
          ["html", "body", "#root", ".tile"].every(
            (s) =>
              getComputedStyle(document.querySelector(s)).backgroundColor === "rgba(0, 0, 0, 0)",
          ),
        ),
        id,
      );
    }
    for (const mode of repeatSilent
      ? ["silent"]
      : count
        ? ["quality", "balanced", "eco", "minimal", "silent"]
        : ["hidden"]) {
      if (count && mode !== "quality") {
        await event({ kind: "tray", action: "space" });
        await main.getByLabel("效能模式", { exact: true }).selectOption(mode);
        await main.getByRole("button", { name: "桌面", exact: true }).click();
      }
      await main.waitForTimeout(repeatSilent ? 4000 : 700);
      assert.equal(data.screen.visible, false);
      assert.equal(data.screen.items.length, count);
      const a = await sample();
      for (let i = 0; i < (repeatSilent ? 30 : 3); i++) {
        await pulse(1);
        await main.waitForTimeout(1000);
      }
      const b = await sample();
      const pct = (key) => (((b[key] - a[key]) * 100) / (b.time - a.time)).toFixed(1);
      console.log(count, mode, pct("cpu"), pct("gpuCpu"), Math.round(b.rss));
    }
  }, JSON.stringify(initial));
}

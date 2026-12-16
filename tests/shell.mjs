// In-memory substitute for Tauri transport only. Each browser page runs real packaged JS.
import { chromium } from "playwright";
import assert from "node:assert/strict";
export async function shell(run, initial) {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  const errors = [],
    calls = [],
    children = new Map(),
    data = { save: initial, screen: null, writing: 0 };
  const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
  try {
    const main = await ctx.newPage();
    const event = (e) => main.evaluate((e) => window.__idleReceive(e), e);
    const setup = async (p, label) => {
      p.setDefaultTimeout(15000);
      p.on("pageerror", (e) => {
        console.error(label, e.message);
        errors.push(e.message);
      });
      await p.exposeFunction("nativeCall", async (cmd, args) => {
        calls.push({ cmd, label, args });
        if (cmd === "plugin:window|available_monitors")
          return (
            data.monitors ?? [
              {
                name: "a",
                scaleFactor: 1,
                position: { x: 0, y: 0 },
                size: { width: 1920, height: 1080 },
                workArea: { position: { x: 0, y: 0 }, size: { width: 1920, height: 1040 } },
              },
            ]
          );
        if (cmd === "bind_edit" && data.failBinding) throw Error("hotkey unavailable");
        if (cmd === "read_state") return data.save ?? null;
        if (cmd === "write_state") {
          if (data.failSave) throw Error("mock disk full");
          if (data.writing++) errors.push("parallel save");
          await new Promise((r) => setTimeout(r, 3));
          data.save = args.state;
          data.writing--;
          return null;
        }
        if (cmd === "measure_tile") return data.bounds ?? null;
        if (cmd === "metrics") return { cpu: 14, ram: 37 };
        if (cmd === "drag_frame") {
          data.shades = args.shades;
          for (const { id, ...box } of args.moves) {
            const tile = data.screen.items.find((item) => item.id === id);
            if (tile) Object.assign(tile.layout, box);
          }
        }
        if (cmd === "sync_windows") {
          data.screen = args;
          await Promise.all(
            args.items
              .filter((i) => children.has(i.id))
              .map((item) =>
                children.get(item.id).evaluate((f) => window.__idleReceive?.(f), item.frame),
              ),
          );
        }
        if (cmd === "widget_input")
          await event({ kind: "input", id: label.slice(5), body: args.body });
        return null;
      });
      await p.addInitScript((label) => {
        window.isTauri = true;
        window.now = 1750000000000;
        Date.now = () => window.now;
        window.__TAURI_INTERNALS__ = {
          metadata: { currentWindow: { label }, currentWebview: { label } },
          transformCallback: () => 1,
          invoke: (cmd, args) => window.nativeCall(cmd, args),
        };
      }, label);
      await p.goto("http://localhost/index.html");
    };
    await ctx.route("**/*", (r) => {
      const path = new URL(r.request().url()).pathname;
      return ["/index.html", "/app.js", "/app.css"].includes(path)
        ? r.fulfill({ path: "dist/desktop" + path })
        : r.abort();
    });
    await setup(main, "main");
    await main.waitForFunction(() => !!window.__idleReceive);
    const add = async (id) => {
      const p = await ctx.newPage();
      children.set(id, p);
      const item = data.screen?.items.find((x) => x.id === id);
      if (item) await p.setViewportSize({ width: item.layout.w, height: item.layout.h });
      await setup(p, "tile-" + id);
      await p.getByTestId(id).waitFor();
      return p;
    };
    await run({
      main,
      add,
      calls,
      event,
      data,
      children,
      browser,
      read: () => JSON.parse(data.save),
      frame: (id) => data.screen.items.find((x) => x.id === id)?.frame,
      pulse: async (seconds) =>
        main.evaluate((s) => {
          window.now += s * 1000;
          window.__idleReceive({ kind: "pulse" });
        }, seconds),
    });
    await main.waitForTimeout(100);
    assert.deepEqual(errors, []);
    assert.equal(
      calls.filter((c) => c.label !== "main" && !["widget_input", "gesture"].includes(c.cmd))
        .length,
      0,
    );
  } finally {
    await browser.close();
  }
}

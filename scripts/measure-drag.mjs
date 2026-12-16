import { shell } from "../tests/shell.mjs";
await shell(async ({ main, add, event, data, calls, frame }) => {
  await main.getByTitle("設定", { exact: true }).click();
  await main.getByText("桌面設定", { exact: true }).click();
  await main.getByLabel("效能模式").selectOption("quality");
  await main.getByTitle("關閉面板").click();
  await main.getByTitle("切換至桌面").click();
  await main.waitForTimeout(300);
  await add("barcore");
  const sprout = await add("companion"),
    core = await add("core");
  await main.waitForTimeout(300);
  await sprout.bringToFront();
  await main.waitForTimeout(700);
  const count = calls.length;
  await event({ kind: "gesture", id: "core", token: 42, resize: false, group: true });
  // Per document: active animations, DOM mutations, rAF callbacks, largest interval in ms.
  const metrics = await Promise.all(
    [core, sprout]
      .map((p) =>
        p.evaluate(
          () =>
            new Promise((done) => {
              const t = [],
                start = performance.now();
              const observer = new MutationObserver((m) => (window.muts += m.length));
              window.muts = 0;
              observer.observe(document.body, {
                attributes: true,
                childList: true,
                subtree: true,
                characterData: true,
              });
              function f(at) {
                t.push(at);
                if (at - start < 1100) return requestAnimationFrame(f);
                observer.disconnect();
                done([
                  document.getAnimations().length,
                  window.muts,
                  t.length,
                  Math.max(...t.slice(1).map((x, i) => x - t[i])),
                ]);
              }
              requestAnimationFrame(f);
            }),
        ),
      )
      .concat([
        main.evaluate(async () => {
          const start = performance.now();
          for (let i = 0; i < 60; i++) {
            await new Promise((r) =>
              setTimeout(r, Math.max(0, start + i * 16.67 - performance.now())),
            );
            window.__idleReceive({
              kind: "motion",
              id: "core",
              token: 42,
              bounds: { x: 1450 - i * 5, y: 60, w: 306, h: 306, held: true, alt: false },
            });
          }
          return performance.now() - start;
        }),
      ]),
  );
  console.log(
    "Chromium only. FPS setting, [animations, mutations, rAF count, worst ms] per document, input duration ms",
    frame("core").fps,
    metrics,
  );
  for (const cmd of ["measure_tile", "sync_windows", "drag_frame", "write_state"]) {
    const picked = calls.slice(count).filter((x) => x.cmd === cmd);
    console.log(cmd, picked.length, Buffer.byteLength(JSON.stringify(picked)));
  }
  await event({
    kind: "motion",
    id: "core",
    token: 42,
    bounds: { x: 1155, y: 60, w: 306, h: 306, held: false, alt: false },
  });
  await main.waitForTimeout(200);
});

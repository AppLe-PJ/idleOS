// Run in a single isolated browser. GPU-process CPU time is not GPU utilization.
import { chromium } from "playwright";
import { readFileSync } from "node:fs";
const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.route("**/*", (r) => r.fulfill({ path: "dist/IDLE.OS.html", contentType: "text/html" }));
  await p.goto("http://localhost/");
  const system = await b.newBrowserCDPSession();
  const client = await p.context().newCDPSession(p);
  await client.send("Performance.enable");
  const gpu = (await system.send("SystemInfo.getInfo")).gpu;
  console.log(b.version(), gpu.auxAttributes.glRenderer, gpu.featureStatus.gpu_compositing);
  const sample = async () => {
    const m = Object.fromEntries(
      (await client.send("Performance.getMetrics")).metrics.map((m) => [m.name, m.value]),
    );
    const processes = (await system.send("SystemInfo.getProcessInfo")).processInfo;
    const cpu = (type) =>
      processes.filter((x) => x.type.toLowerCase() === type).reduce((sum, x) => sum + x.cpuTime, 0);
    let rss = 0;
    for (const x of processes.filter((x) => x.type === "renderer")) {
      try {
        rss += +readFileSync("/proc/" + x.id + "/status", "utf8").match(/VmRSS:\s+(\d+)/)[1];
      } catch {
        rss = NaN;
      }
    }
    return {
      time: m.Timestamp,
      cpu: cpu("renderer"),
      gpu: cpu("gpu"),
      heap: m.JSHeapUsedSize / 1048576,
      rss: rss / 1024,
    };
  };
  for (const mode of ["完整", "輕量", "關閉"]) {
    await p.getByTitle("偏好設定").click();
    await p.getByRole("button", { name: mode, exact: true }).click();
    await p.keyboard.press("Escape");
    await p.mouse.move(1, 1);
    await p.waitForTimeout(1100);
    const a = await sample();
    const frames = await p.evaluate(
      () =>
        new Promise((done) => {
          const start = performance.now();
          let frames = 0;
          const run = (t) => {
            frames++;
            if (t - start >= 5000) done(frames);
            else requestAnimationFrame(run);
          };
          requestAnimationFrame(run);
        }),
    );
    const z = await sample(),
      elapsed = z.time - a.time;
    console.log(mode, {
      cpu: ((z.cpu - a.cpu) * 100) / elapsed,
      gpuProcess: ((z.gpu - a.gpu) * 100) / elapsed,
      rss: z.rss,
      heap: z.heap,
      fps: frames / elapsed,
      animations: await p.evaluate(() => document.getAnimations().length),
    });
  }
} finally {
  await b.close();
}

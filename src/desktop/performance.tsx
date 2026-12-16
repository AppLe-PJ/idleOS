// Frame pacing applies only to visuals. The host clock always advances against elapsed time.
const budgets = {
  quality: { label: "Quality", fps: 60, sample: 3000, paint: 1000 },
  balanced: { label: "Balanced", fps: 30, sample: 5000, paint: 1000 },
  eco: { label: "Eco", fps: 15, sample: 15000, paint: 1000 },
  minimal: { label: "Minimal", fps: 4, sample: 30000, paint: 3000 },
  silent: { label: "Silent", fps: 0, sample: 0, paint: 15000 },
};
const budget = () => budgets[space().performance] ?? budgets.balanced;
let pacing = 60;
const naturalEasing = new WeakMap();
function pace(animation) {
  const effect = animation.effect;
  if (!effect || pacing === 60 || !pacing) return;
  const t = effect.getTiming();
  if (!naturalEasing.has(effect)) naturalEasing.set(effect, t.easing);
  if (typeof t.duration === "number" && t.duration > 0)
    effect.updateTiming({
      easing: "steps(" + Math.max(1, Math.round((t.duration * pacing) / 1000)) + ")",
    });
}
function onMotion(e) {
  if (pacing && pacing !== 60) for (const a of e.target.getAnimations()) pace(a);
}
function paceWindow(fps) {
  if (fps === pacing) return;
  pacing = fps;
  document.documentElement.classList.toggle("still", !fps);
  for (const a of document.getAnimations()) {
    if (fps === 60) {
      if (naturalEasing.has(a.effect))
        a.effect.updateTiming({ easing: naturalEasing.get(a.effect) });
    } else pace(a);
  }
}
function watchMotion() {
  document.addEventListener("animationstart", onMotion, true);
  document.addEventListener("transitionrun", onMotion, true);
}
function PowerControls() {
  return (
    <label className="budget">
      效能模式
      <select
        value={space().performance}
        aria-label="效能模式"
        onChange={(e) => changeSpace({ performance: e.target.value })}
      >
        {Object.entries(budgets).map(([key, b]) => (
          <option key={key} value={key}>
            {b.label} · {b.fps ? b.fps + " FPS" : "停止動態"}
          </option>
        ))}
      </select>
    </label>
  );
}

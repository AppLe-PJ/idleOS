const widgetIds = [
    "core",
    "processor",
    "storage",
    "companion",
    "research",
    "capacitor",
    "mixer",
    "clock",
    "task",
    "signal",
    "note",
    "launcher",
    "sorter",
    "recycler",
    "amplifier",
    "synth",
    "monitor",
    "pulse",
    "mirror",
  ],
  defaults = () => ({
    full: { visible: widgetIds.slice(0, 12), layouts: {} },
    desk: { visible: ["core", "companion"], layouts: {} },
  }),
  profile = () => ({ tools: { note: "", tasks: [] }, game: fresh(Date.now()), boards: defaults() }),
  saveKey = "idle.os.v3";
async function loadSave() {
  const a = native
    ? await W("read_state")
    : (localStorage.getItem(saveKey) ??
      localStorage.getItem("idle.os.v2") ??
      localStorage.getItem("idle.os.v1"));
  if (
    a &&
    !native &&
    !JSON.parse(a).desktopVersion &&
    localStorage.getItem("idle.os.before-desktop") === null
  )
    localStorage.setItem("idle.os.before-desktop", a);
  if (
    a &&
    !native &&
    JSON.parse(a).desktopVersion === 1 &&
    localStorage.getItem("idle.os.before-qol") === null
  )
    localStorage.setItem("idle.os.before-qol", a);
  const result = a
    ? migrate(a)
    : {
        version: 3,
        main: profile(),
        lab: profile(),
        mode: "full",
        power: "normal",
        pin: !0,
        sound: preferences,
      };
  return { ...result, desktopVersion: 2 };
}
function migrate(a) {
  const i = JSON.parse(a);
  if (![1, 2, 3].includes(i.version)) throw Error("無法辨識存檔版本");
  for (const r of [i.main, i.lab]) {
    if (
      !r?.boards?.full ||
      !r.boards.desk ||
      !Number.isFinite(r.game?.at) ||
      !r.game.timer ||
      !Array.isArray(r.game.tech)
    )
      throw Error("存檔毀損");
    if (i.version === 1)
      for (const o of ["desk", "full"]) {
        const f = r.boards[o];
        for (const [h, m] of Object.entries(f.layouts)) {
          const p = Number(h) * 4;
          if ([4, 8, 12].includes(p))
            for (const g of p === 12 ? [12, 16] : [p])
              f.layouts["grid" + g] = m.map((v) => ({
                ...v,
                x: Math.floor((v.x * g) / p),
                w: Math.max(4, Math.floor((v.w * g) / p)),
                h: Math.ceil((v.h * 2) / 3),
                y: Math.ceil((v.y * 2) / 3),
              }));
        }
      }
    ((r.tools ??= { note: "", tasks: [] }),
      (r.game = {
        ...fresh(r.game.at),
        capacityFactor:
          i.version < 3 && r.game.storage > 9
            ? 2 ** (r.game.storage - 9) / (r.game.storage / 9) ** balance.storagePower
            : 1,
        ...r.game,
        links: routes.map((o, f) => r.game.links?.[f] ?? !0),
      }));
  }
  return ((i.sound = { ...preferences, ...i.sound }), (i.version = 3), i);
}
// At most one in-flight transaction and one pending snapshot. Callers wait for
// the transaction that includes their change, even during a burst of input.
let ky = Promise.resolve(),
  queuedWrite;
function persist(a) {
  if (artOnly || tileId) return Promise.resolve();
  const i = JSON.stringify(a);
  if (!native)
    try {
      return (localStorage.setItem(saveKey, i), Promise.resolve());
    } catch (o) {
      return Promise.reject(o);
    }
  if (queuedWrite) {
    queuedWrite.state = i;
    return queuedWrite.done;
  }
  const next = {
    state: i,
    done: ky.then(() => {
      queuedWrite = undefined;
      return W("write_state", { state: next.state });
    }),
  };
  queuedWrite = next;
  ky = next.done.catch(() => {});
  return next.done;
}

// Only the main WebView starts the clock, holds both profiles and writes SQLite.
// A tile receives a disposable view of the active game and sends intents back.
type RunMode = "dashboard" | "desktop" | "hybrid" | "silent";
const modes: Record<RunMode, string> = {
  dashboard: "主介面",
  desktop: "桌面",
  hybrid: "並行",
  silent: "靜默",
};
const tileId = we?.label.startsWith("tile-") ? we.label.slice(5) : "";
const isHost = native && !tileId;
let currentFrame,
  generation = 0;
// Forward one-shot feedback only to its live surface. Audio remains owned by
// the host, so a Hybrid action never plays an upgrade cue twice.
const tileEffects = new Map();
function shareEffect(cue, id, text) {
  if (
    !isHost ||
    !_e?.save ||
    !profileNow().desktop?.profiles ||
    !tileList().includes(id) ||
    !budget().fps
  )
    return;
  tileEffects.set(id, { cue, text });
  scheduleSync();
}
const profileNow = () => _e.save[gs()];
const desktopState = () => profileNow().desktop;

const hasMain = () => ["dashboard", "hybrid"].includes(desktopState().mode);
const hasTiles = () => ["desktop", "hybrid"].includes(desktopState().mode);
const tileList = () =>
  hasTiles()
    ? space().enabled.filter((id) => allIds.includes(id) && unlocked(id, profileNow().game))
    : [];
function changeDesktop(patch) {
  const d = { ...desktopState(), ...patch };
  if (d.mode === "desktop" && !d.profiles[d.active].docked)
    d.profiles = d.profiles.map((p, i) => (i === d.active ? firstDock(p) : p));
  modify({ desktop: d });
}

function changeMode(mode: RunMode) {
  if (mode in modes) {
    if (mode !== "hybrid") editing = false;
    if (mode !== "desktop") expanded = false;
    changeDesktop({ mode });
  }
}
function toggleTile(id) {
  const old = space().enabled,
    tiles = { ...space().tiles };
  // Keep already placed windows still when siblings are removed.
  const positions = placeTiles(old);
  for (const key of old) tiles[key] = { ...positions[key], ...tiles[key] };
  changeSpace({ tiles, enabled: old.includes(id) ? old.filter((x) => x !== id) : [...old, id] });
}
function tileSpec(id, profile = space()) {
  const [w, h] = livingSizes[id];
  return { opacity: 100, width: w * 78 - 6, height: h * 78 - 6, ...profile.tiles[id] };
}
const allowedActions = {
  core: ["tap", "upgrade"],
  processor: ["pause", "upgrade"],
  storage: ["upgrade"],
  companion: ["pet"],
  research: ["research"],
  capacitor: ["release", "charge"],
  signal: ["claim"],
  clock: ["timer", "resetTimer", "minutes"],
  mixer: ["mix"],
  mirror: ["mirror"],
  pulse: ["boost"],
  amplifier: ["amplify"],
  synth: ["craft"],
};
function requestTile(body) {
  return W("widget_input", { body: { ...body, epoch: currentFrame?.epoch } });
}
function acceptInput(id, body) {
  if (!body) return;
  if (id.startsWith("bar")) return barInput(id, body);
  if (id === "hub" && showCenter()) return hubInput(body);
  if (!tileList().includes(id)) return;
  if (body.kind === "ready") {
    scheduleSync();
    return;
  }
  if (body.epoch !== generation) return;
  if (body.kind === "nudge" && Object.hasOwn(arrows, body.key)) return nudgeTile(id, body.key);
  if (body.kind === "home") return home();
  if (body.kind === "edit") return editDesktop(true);
  if (body.kind === "hide" && editing) {
    toggleTile(id);
    return;
  }
  if (
    body.kind === "open" &&
    ["journal", "control", "tree", "reconstruction", "timer", ...Object.keys(ds)].includes(
      body.panel,
    )
  ) {
    present(body.panel);
    return;
  }
  if (body.kind === "task" && id === "task") {
    const tasks = profileNow().tools.tasks;
    if (body.add && typeof body.add === "string" && tasks.length < 100)
      saveTools({ tasks: [...tasks, { text: body.add.slice(0, 120), done: false }] });
    else if (tasks[body.index]?.text === body.text && Number.isInteger(body.index)) {
      saveTools({ tasks: tasks.map((t, i) => (i === body.index ? { ...t, done: !t.done } : t)) });
    }
  }
  if (id === "signal" && body.kind === "events") preference({ events: !!body.on });
  const a = body.action;
  if (body.kind !== "action" || !allowedActions[id]?.includes(a?.type)) return;
  if (a.type === "research" && (!Number.isInteger(a.id) || !techs[a.id])) return;
  dispatch({ type: a.type, key: id, id: a.id, value: a.value });
}
function reveal() {
  checkScreens(true);
  we.unminimize()
    .then(() => we.setFocus())
    .catch(() => {});
}
function present(panel = null) {
  changeMode(hasTiles() ? "hybrid" : "dashboard");
  Ca({ request: { panel } });
  reveal();
}
let busy = false,
  pending = false,
  lastScope = "",
  lastSave = 0,
  lastSample = 0,
  sampling = false;
// Coalesce rapid user edits. Only one native reconciliation runs at a time.
function scheduleSync() {
  if (pending || _e.quitting) return;
  pending = true;
  if (!busy) queueMicrotask(publish);
}
async function publish() {
  if (busy) return;
  busy = true;
  try {
    while (pending && !_e.quitting) {
      pending = false;
      const { game, tools } = profileNow(),
        ids = tileList(),
        visible = hasMain();
      paceWindow(budget().fps);
      const scope = gs() + "|" + desktopState().active + "|" + ids.join(",");
      if (scope !== lastScope) {
        generation++;
        lastScope = scope;
      }

      const items = ids.map((id) => {
        const spec = tileSpec(id);
        const layout = layoutOf(id, spec);
        const max = ownedTier(game, id);
        const n =
          spec.skin === 0 ? max : spec.skin > 0 && spec.skin <= max ? spec.skin : look(game, id);
        return {
          id,
          width: spec.width,
          height: spec.height,
          layout,
          frame: {
            id,
            guide: guides.get(id),
            effect: tileEffects.get(id),
            epoch: generation,
            n,
            editing,
            spec,
            game,
            sound: _e.save.sound,
            fps: budget().fps,
            power: "normal",
            tools: {
              tasks: id === "task" ? tools.tasks : [],
              note: id === "note" ? tools.note : "",
            },
            sample: id === "monitor" ? _e.metrics : sd,
          },
        };
      });
      items.push(...bars());
      for (const item of items)
        if (liveOffsets.has(item.id)) Object.assign(item.layout, liveOffsets.get(item.id));
      if (showCenter()) items.push(hubSurface());
      tileEffects.clear();
      if (!items.length && visible === lastVisible && !previousCount) continue;
      await W("sync_windows", { items, visible });
      lastVisible = visible;
      previousCount = items.length;
    }
  } catch (e) {
    pending = false;
    if (!hasMain() || hasTiles()) changeMode("dashboard");
    toast("桌面視窗同步失敗 · " + String(e));
    we.show();
    lastVisible = undefined;
    previousCount = 1;
    pending = false;
  } finally {
    busy = false;
  }
}
let lastVisible,
  previousCount = 0;
let lastPaint = 0,
  skipPaint = false;
function pulse() {
  if (_e.quitting) return;
  const now = Date.now(),
    target = budget();
  if (now >= nextScreenCheck) checkScreens();
  skipPaint = (!hasMain() && !tileList().length) || now - lastPaint < target.paint;
  if (!skipPaint) lastPaint = now;
  try {
    refreshGame();
  } finally {
    skipPaint = false;
  }
  if (now - lastSave >= 15000) {
    lastSave = now;
    saveNow();
  }
  const wants = hasMain() || tileList().includes("monitor");
  if (!wants || !target.sample) {
    if (_e.metrics !== sd) Ca({ metrics: sd });
  } else if (!sampling && now - lastSample >= target.sample) {
    lastSample = now;
    sampling = true;
    W("metrics")
      .then((metrics) => Ca({ metrics: metrics ?? sd }))
      .catch(() => Ca({ metrics: sd }))
      .finally(() => {
        sampling = false;
      });
  }
}
async function quitDesktop() {
  if (_e.quitting) return;
  await finishMoves();
  refreshGame();
  Ca({ quitting: true });
  await jd().catch(() => {});
  if (await saveNow()) {
    await W("finish");
    return;
  }
  Ca({ quitting: false });
  changeMode("dashboard");
  we.show();
}
function receiveHost(event) {
  if (_e.quitting) return;
  switch (event.kind) {
    case "gesture":
      beginMove(event);
      break;
    case "border":
      borderResize(event);
      break;
    case "tray":
      tray(event.action);
      break;
    case "pulse":
      pulse();
      break;
    case "input":
      acceptInput(event.id, event.body);
      break;
    case "dashboard":
      if (event.recover) restorePointer();
      home();
      break;
    case "close":
      if (event.label === "main" && _e.save.os.quit) {
        quitDesktop();
        return;
      }
      if (event.label === "main") changeMode(hasMain() && hasTiles() ? "desktop" : "silent");
      else if (event.label === "tile-hub") changeDesktop({ hideCenter: true });
      else if (tileList().includes(event.label.slice(5))) toggleTile(event.label.slice(5));
  }
}
async function startHost() {
  _e.save.os = { key: "E", homeKey: "I", quit: false, ..._e.save.os };
  watchMotion();
  deskScreens = normalizeScreens(await rx().catch(() => []));
  await bindEdit(_e.save.os.key, true);
  await bindEdit(_e.save.os.homeKey, true, true);
  W("startup", { enabled: null })
    .then((startup) => Ca({ startup }))
    .catch(() => {});

  for (const slot of [_e.save.main, _e.save.lab])
    if (!slot.desktop?.profiles) slot.desktop = createDesktop(slot);
  for (const slot of [_e.save.main, _e.save.lab]) {
    slot.desktop.profiles = slot.desktop.profiles.map((p, i) => {
      const profile = anchorProfile(p);
      return slot.desktop.mode === "desktop" && slot.desktop.active === i
        ? firstDock(profile)
        : profile;
    });
  }
  _e.save.power = "normal";
  Ca({ metrics: sd });
  lastSave = Date.now();
  if (_e.homeError || _e.bindingError) {
    desktopState().mode = "dashboard";
    Ca({ request: { panel: "desktop" } });
  }
  window.__idleReceive = receiveHost;
  bx(scheduleSync);
  scheduleSync();
}
function startTile(root) {
  let lastView = "";
  watchMotion();
  document.documentElement.classList.add("tileRoot");
  document.addEventListener("click", clicks);
  window.__idleReceive = (frame) => {
    if (frame.id !== tileId) return;
    if (tileId.startsWith("bar")) {
      if (JSON.stringify(currentFrame) !== JSON.stringify(frame))
        root.render(<GroupBar frame={frame} />);
      currentFrame = frame;
      return;
    }
    if (tileId === "hub") {
      const same = JSON.stringify(currentFrame) === JSON.stringify(frame);
      currentFrame = frame;
      if (!same) root.render(<Hub frame={frame} />);
      return;
    }
    paceWindow(frame.fps);
    currentFrame = frame;
    if (["task", "note", "sorter", "launcher", "recycler", "monitor"].includes(tileId)) {
      const view = JSON.stringify({ ...frame, game: null });
      if (lastView === view) return;
      lastView = view;
    }
    configureAudio(frame.sound);
    Ca({
      lab: false,
      save: { sound: frame.sound, power: frame.power, main: { tools: frame.tools } },
    });
    root.render(<Tile frame={frame} />);
  };
  requestTile({ kind: "ready" });
}
function Tile({ frame }) {
  const { game, id, sound, power, sample, n } = frame;
  k.useEffect(() => {
    if (frame.effect) visualCue(frame.effect.cue, id, frame.effect.text);
  }, [frame.effect]);
  return (
    <div
      className={
        "app native tile " +
        power +
        (frame.spec.bare ? " bare" : "") +
        (sound.reduced ? " reduced" : "")
      }
      tabIndex={0}
      onKeyDown={(e) => {
        if (
          arrows[e.key] &&
          !e.target.closest("input,textarea,select") &&
          !e.ctrlKey &&
          !e.metaKey
        ) {
          e.preventDefault();
          requestTile({ kind: "nudge", key: e.key });
        }
      }}
      data-appearance="living"
      data-motion={sound.lightMotion ? "light" : "full"}
      onPointerDown={(e) => {
        if (
          frame.editing ||
          frame.spec.locked ||
          e.defaultPrevented ||
          e.target.closest(
            "button,input,textarea,form,select,label,a,[role=button],[role=switch],.widgetMenu",
          )
        )
          return;
        const blank = e.target.matches(".tile,.ex,.piece");
        gestureStart(e, false, blank && !!frame.spec.group);
      }}
      onPointerDownCapture={(e) => {
        if (!frame.editing && !frame.spec.locked && e.altKey) {
          e.stopPropagation();
          gestureStart(e, e.shiftKey);
        }
      }}
      style={{
        "--tone": sound.hue,
        "--zoom": 1,
        opacity: frame.editing ? 1 : frame.spec.opacity / 100,
      }}
    >
      <article
        className={"ex ex-" + id}
        data-testid={id}
        data-mk={n}
        data-chassis={n}
        style={{ "--stage": n }}
      >
        <div
          className="piece"
          ref={(el) => {
            if (el) el.inert = frame.editing;
          }}
        >
          <Face
            id={id}
            g={game}
            n={n}
            sample={sample}
            open={(panel) => requestTile({ kind: "open", panel })}
          />
        </div>
        {frame.editing && <Grip id={id} />}
        <TileMenu frame={frame} />
        {frame.guide && <Landing guide={frame.guide} />}
        {!frame.editing && !frame.spec.locked && (
          <button
            className="tileHandle"
            title="拖曳移動 · Alt 暫停吸附"
            onPointerDown={(e) => gestureStart(e, false)}
          >
            ⠿
          </button>
        )}
      </article>
    </div>
  );
}
function NativeHost() {
  useApp();
  return hasMain() ? <App /> : null;
}

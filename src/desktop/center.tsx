// A small, independent control surface. It only receives workspace labels and
// display settings, never a save or game payload.
let expanded = false;
const showCenter = () => desktopState().mode === "desktop" && !desktopState().hideCenter;
function home() {
  editing = false;
  expanded = false;
  changeMode("dashboard");
  Ca({ request: { panel: null }, intro: null });
  we.show()
    .then(reveal)
    .catch(() => {});
}
function chooseMode(mode) {
  if (["desktop", "silent"].includes(mode) && !_e.save.os["seen" + mode]) {
    present("desktopSettings");
    Ca({ intro: mode });
  } else changeMode(mode);
}
function ModeIntro() {
  const { intro, save, homeError } = useApp();
  if (!intro) return null;
  return (
    <div className="modeIntro" role="alert">
      <b>{intro === "desktop" ? "桌面會隱藏主介面" : "靜默會隱藏所有視窗"}</b>
      <p>
        按一下系統匣的 IDLE.OS 圖示
        {!homeError && save.os.homeKey ? "，或按 Ctrl + Alt + " + save.os.homeKey : ""}
        ，即可返回主介面。{intro === "desktop" ? "也可在元件上按右鍵。" : ""}
      </p>
      <div className="edge">
        <button className="soft" onClick={() => Ca({ intro: null })}>
          取消
        </button>
        <button
          className="dark"
          onClick={() => {
            desktopPreference({ ["seen" + intro]: true });
            Ca({ intro: null });
            changeMode(intro);
          }}
        >
          進入{modes[intro]}
        </button>
      </div>
    </div>
  );
}
function hubSurface() {
  const d = desktopState(),
    c = d.center ?? {},
    screen = findDisplay(c.monitor);
  const width = expanded ? 260 : 56,
    height = expanded ? 362 : 56;
  const spec = {
    ...c,
    width,
    height,
    x: c.x ?? 16,
    y: c.y ?? Math.max(0, screen.height / screen.scale - 74),
  };
  const layout = layoutOf("hub", spec, {});
  return {
    id: "hub",
    width,
    height,
    layout: { ...layout, locked: !!c.locked, pass: false },
    frame: {
      id: "hub",
      spec,
      expanded,
      epoch: generation,
      profiles: d.profiles.map((p) => p.name),
      active: d.active,
      performance: space().performance,
    },
  };
}
function hubInput(body) {
  if (body.kind === "ready") {
    scheduleSync();
    return;
  }
  if (body.epoch !== generation) return;
  const d = desktopState();
  switch (body.kind) {
    case "expand":
      expanded = !expanded;
      Ca({});
      break;
    case "lock":
    case "fade":
      changeDesktop({
        center: { ...d.center, [body.kind === "lock" ? "locked" : "fade"]: body.on === true },
      });
      break;
    case "home":
      home();
      break;
    case "hide":
      expanded = false;
      changeDesktop({ hideCenter: true });
      break;
    case "mode":
      if (Object.hasOwn(modes, body.mode)) chooseMode(body.mode);
      break;
    case "profile":
      if (Number.isInteger(body.index) && d.profiles[body.index]) activate(body.index);
      break;
    case "power":
      if (Object.hasOwn(budgets, body.power)) changeSpace({ performance: body.power });
      break;
    case "hideAll":
      chooseMode("silent");
      break;
    case "edit":
    case "recover":
    case "space":
      tray(body.kind);
      break;
  }
}
function Hub({ frame: f }) {
  const send = (kind, data = {}) => requestTile({ kind, ...data });
  const logo = (
    <button
      className="logoKey"
      title={f.expanded ? "收起控制器" : "開啟控制中心"}
      onClick={() => send("expand")}
    >
      <img alt="IDLE.OS" src={document.querySelector("link[rel=icon]").href} />
    </button>
  );
  return (
    <aside
      data-testid="hub"
      className={"controlHub " + (f.expanded ? "expanded" : f.spec.fade ? "fade" : "")}
      onKeyDown={(e) => {
        if (e.key === "Escape" && f.expanded) send("expand");
      }}
    >
      <header>
        {logo}
        {f.expanded && <strong>IDLE.OS</strong>}
        {!f.spec.locked && (
          <button
            title="拖動控制器"
            className="grabHub"
            onPointerDown={(e) => gestureStart(e, false)}
          >
            <svg width="10" height="18" viewBox="0 0 10 18">
              {[3, 9, 15].map((y) => (
                <g key={y} fill="currentColor">
                  <circle cx="2" cy={y} r="1.3" />
                  <circle cx="8" cy={y} r="1.3" />
                </g>
              ))}
            </svg>
          </button>
        )}
      </header>
      {f.expanded && (
        <>
          <button className="homeKey" onClick={() => send("home")}>
            返回主介面
          </button>
          <div className="hubActions">
            <button onClick={() => send("edit")}>編輯佈局</button>
            <button onClick={() => send("space")}>新增元件</button>
            <button onClick={() => send("hideAll")}>隱藏全部元件</button>
            <button onClick={() => send("recover")}>恢復滑鼠</button>
          </div>
          <label>
            模式
            <select
              aria-label="模式"
              value="desktop"
              onChange={(e) => send("mode", { mode: e.target.value })}
            >
              {Object.entries(modes).map(([id, name]) => (
                <option value={id} key={id}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <label>
            工作空間
            <select value={f.active} onChange={(e) => send("profile", { index: +e.target.value })}>
              {f.profiles.map((name, i) => (
                <option key={i} value={i}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <label>
            效能
            <select
              value={f.performance}
              onChange={(e) => send("power", { power: e.target.value })}
            >
              {Object.entries(budgets).map(([id, b]) => (
                <option key={id} value={id}>
                  {b.label}
                </option>
              ))}
            </select>
          </label>
          <footer>
            <button
              aria-pressed={!!f.spec.locked}
              onClick={() => send("lock", { on: !f.spec.locked })}
            >
              鎖定
            </button>
            <button aria-pressed={!!f.spec.fade} onClick={() => send("fade", { on: !f.spec.fade })}>
              淡出
            </button>
            <button onClick={() => send("hide")}>隱藏</button>
          </footer>
        </>
      )}
    </aside>
  );
}
function TileMenu({ frame }) {
  const [open, setOpen] = k.useState(false);
  k.useEffect(() => {
    const show = (e) => {
      e.preventDefault();
      setOpen(true);
    };
    const close = () => setOpen(false);
    document.addEventListener("contextmenu", show);
    window.addEventListener("blur", close);
    return () => {
      document.removeEventListener("contextmenu", show);
      window.removeEventListener("blur", close);
    };
  }, []);
  if (!open) return null;
  return (
    <div
      className="widgetMenu"
      onClick={() => setOpen(false)}
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpen(false);
      }}
    >
      <button autoFocus onClick={() => requestTile({ kind: "home" })}>
        返回主介面
      </button>
      <button onClick={() => requestTile({ kind: "edit" })}>編輯佈局</button>
      <button>取消</button>
    </div>
  );
}

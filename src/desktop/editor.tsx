type Bounds = { x: number; y: number; w: number; h: number };
type Options = {
  locked: boolean;
  pass: boolean;
  pin: boolean;
  opacity: number;
  width: number;
  height: number;
  x?: number;
  y?: number;
  skin?: number;
  monitor?: string;
};
let editing = false;
let deskScreens = [];
const crop = (value, low, high) => Math.min(high, Math.max(low, value));
function patchTile(id, patch) {
  const tiles = space().tiles;
  changeSpace({
    tiles: { ...tiles, [id]: { ...tiles[id], ...patch } },
    ...("x" in patch || "width" in patch ? { placed: true } : {}),
  });
}
function dimensions(id) {
  if (id === "hub") return { minW: 56, minH: 56 };
  const [w, h, mw = w, mh = h] = livingSizes[id];
  return { minW: mw * 68 - 2, minH: mh * 68 - 2 };
}
const changes = new Map();
// Geometry travels separately from game snapshots. The OS feeds native moves;
// border resizes without an explicit gesture use a one-shot measurement loop.
function nextMeasure(g) {
  if (!g.token) g.timer = setTimeout(() => remember(g.id), 16);
}
function paintDrag(g, moves = [], shades = []) {
  const key = JSON.stringify([moves, shades]);
  if (g.lastPaint === key) return;
  g.lastPaint = key;
  W("drag_frame", { moves, shades }).catch(() => {});
}
function previewRects(r, peer, guide, exchange) {
  const scale = onScreen(r).scale;
  const strokes = [];
  const line = (x, y, w, h, alpha = 110) =>
    strokes.push({
      x: Math.round(x),
      y: Math.round(y),
      w: Math.max(1, Math.round(w)),
      h: Math.max(1, Math.round(h)),
      alpha,
    });
  const outline = (q, n) => {
    const { x, y, w, h } = q;
    line(x, y, w, n);
    line(x, y + h - n, w, n);
    line(x, y, n, h);
    line(x + w - n, y, n, h);
  };
  line(r.x, r.y, r.w, r.h, 35);
  outline(r, Math.ceil(scale));
  if (peer) outline(peer, Math.ceil(3 * scale));
  if (exchange) line(exchange.x, exchange.y, exchange.w, exchange.h, 50);
  const t = peer ?? r;
  const left = Math.min(r.x, t.x) - 10 * scale,
    top = Math.min(r.y, t.y) - 10 * scale;
  if (guide.x != null)
    line(r.x + guide.x * scale, top, scale, Math.max(r.y + r.h, t.y + t.h) - top + 10 * scale);
  if (guide.y != null)
    line(left, r.y + guide.y * scale, Math.max(r.x + r.w, t.x + t.w) - left + 10 * scale, scale);
  return strokes;
}
function beginMove(event) {
  const id = event.id;
  const bundle = event.group || id.startsWith("bar") ? groupDrag(event) : null;
  if (!bundle && (id === "hub" ? !showCenter() : !tileList().includes(id))) return;
  clearTimeout(changes.get(id)?.timer);
  const gesture = {
    ...event,
    blockedGroup: event.group && !bundle && !!tileSpec(id).group,
    bundle,
    epoch: generation,
    origin:
      bundle?.rects.get(id) ?? (id === "hub" ? hubSurface().layout : layoutOf(id, tileSpec(id))),
  };
  changes.set(id, gesture);
  nextMeasure(gesture);
}
function borderResize({ id, width, height }) {
  if (liveOffsets.has(id) || changes.has(id) || !tileList().includes(id)) return;
  const prev = layoutOf(id, tileSpec(id));
  if (!prev.locked && !prev.pass && (prev.w !== width || prev.h !== height))
    beginMove({ id, resize: true });
}
async function remember(id, finish = false, sample = null) {
  const gesture = changes.get(id);
  if (!gesture) return;
  clearTimeout(gesture.timer);
  const serial = (gesture.serial = (gesture.serial ?? 0) + 1);
  const b = sample ?? (await W("measure_tile", { id, dragging: true }).catch(() => null));
  if (gesture.serial !== serial || gesture !== changes.get(id)) return;
  if (
    !b?.w ||
    !b?.h ||
    gesture.epoch !== generation ||
    (!gesture.bundle && (id === "hub" ? !showCenter() : !tileList().includes(id)))
  ) {
    changes.delete(id);
    liveOffsets.clear();
    scheduleSync();
    paintDrag(gesture);
    return;
  }
  const prev = gesture.origin;
  const held = b.held && !finish;
  if (space().docked && !gesture.resize && !gesture.started) {
    gesture.started = Math.hypot(b.x - prev.x, b.y - prev.y) >= 5 * onScreen(prev).scale;
    if (!gesture.started) {
      if (held) nextMeasure(gesture);
      else {
        changes.delete(id);
        revisions.set(id, (revisions.get(id) ?? 0) + 1);
        scheduleSync();
      }
      return;
    }
  }
  if (gesture.blockedGroup) {
    if (held) nextMeasure(gesture);
    else {
      changes.delete(id);
      revisions.set(id, (revisions.get(id) ?? 0) + 1);
      scheduleSync();
    }
    return;
  }
  if (gesture.bundle) {
    if (!held) {
      liveOffsets.clear();
      changes.delete(id);
      for (const key of gesture.bundle.rects.keys())
        revisions.set(key, (revisions.get(key) ?? 0) + 1);
    }
    translateGroup(gesture, b, held);
    if (held) {
      paintDrag(
        gesture,
        [...liveOffsets].map(([id, r]) => ({ id, ...r })),
      );
      nextMeasure(gesture);
    }
    return;
  }
  const magnetic = id !== "hub" && !gesture.resize;
  const result = magnetic ? magnet(id, b, gesture) : dropPosition(id, b, gesture);
  if (held) {
    if (id !== "hub") {
      const rect = result.preview ?? layoutOf(id, { ...tileSpec(id), ...result.pos });
      paintDrag(gesture, [], previewRects(rect, result.target, result.guide, result.exchange));
    }
    gesture.layout = space().tiles;
    gesture.lastResult = result;
    gesture.alt = b.alt;
    nextMeasure(gesture);
    return;
  }
  const { tiles, pos } =
    magnetic &&
    gesture.layout === space().tiles &&
    gesture.lastResult?.target &&
    gesture.alt === b.alt
      ? gesture.lastResult
      : result;
  changes.delete(id);
  if (gesture.lastPaint) paintDrag(gesture);
  if (!gesture.lastResult && prev.x === b.x && prev.y === b.y && prev.w === b.w && prev.h === b.h) {
    scheduleSync();
    return;
  }
  // Force a native correction even when the snap point equals the old cached target.
  revisions.set(id, (revisions.get(id) ?? 0) + 1);
  if (id === "hub") {
    const { monitor, x, y } = pos;
    changeDesktop({ center: { ...desktopState().center, monitor, x, y } });
  } else if (magnetic)
    changeSpace({ tiles, placed: true, docked: space().docked || !!tiles[id].group });
  else {
    patchTile(id, pos);
  }
}
async function finishMoves() {
  await Promise.all([...changes.keys()].map((id) => remember(id, true)));
}
function desktopPreference(patch) {
  Ca({ save: { ..._e.save, os: { ..._e.save.os, ...patch } } });
  saveNow();
}
async function bindEdit(key, initial = false, home = false) {
  const errorKey = home ? "homeError" : "bindingError";
  try {
    await W("bind_edit", { key, home });
    if (!initial) desktopPreference(home ? { homeKey: key } : { key });
    Ca({ [errorKey]: "" });
  } catch {
    const message =
      (home ? "返回" : "編輯") + "快捷鍵註冊失敗，請改選其他鍵。仍可從系統匣恢復操作。";
    Ca({ [errorKey]: message });
    if (!initial) toast(message);
  }
}
function editDesktop(on) {
  editing = on;
  if (on) {
    changeMode("hybrid");
    Ca({ request: { panel: "desktop" } });
    reveal();
  } else {
    finishMoves();
    Ca({});
    saveNow();
  }
}
function restorePointer() {
  const tiles = { ...space().tiles };
  if (!Object.values(tiles).some((t) => t.pass)) return;
  for (const id of Object.keys(tiles)) tiles[id] = { ...tiles[id], pass: false };
  changeSpace({ tiles });
}
function tray(action) {
  switch (action) {
    case "hub":
      expanded = false;
      changeDesktop({ hideCenter: false, center: {} });
      changeMode("desktop");
      break;
    case "toggle":
      tray(hasTiles() ? "hide" : "show");
      break;
    case "hide":
      changeMode(hasMain() ? "dashboard" : "silent");
      break;
    case "show":
      changeMode(hasMain() ? "hybrid" : "desktop");
      break;
    case "edit":
      editDesktop(true);
      break;
    case "recover": {
      restorePointer();
      present("desktop");
      break;
    }
    case "pause":
      preference({ reduced: !_e.save.sound.reduced });
      break;
    case "settings":
      present("settings");
      break;
    case "performance":
      present("desktopSettings");
      break;
    case "gaming":
      activate(1);
      changeMode("silent");
      break;
    case "next":
      activate((desktopState().active + 1) % desktopState().profiles.length);
      break;
    case "space":
      present("desktop");
      break;
    case "quit":
      quitDesktop();
      break;
  }
}
function gestureStart(e, resize, group = false) {
  if (e.button !== 0) return;
  e.preventDefault();
  W("gesture", { resize, free: e.altKey, group }).catch(() => {});
}
function Grip({ id }) {
  return (
    <div className="tileGrip">
      <span>{ni[id]}</span>
      <button
        title="移除元件"
        onPointerDown={(e) => e.stopPropagation()}
        onClick={() => requestTile({ kind: "hide" })}
      >
        ×
      </button>
      <button
        title="縮放元件"
        onPointerDown={(e) => {
          e.stopPropagation();
          gestureStart(e, true);
        }}
      >
        ↘
      </button>
    </div>
  );
}
function TileOptions({ id, g, prefs }) {
  const s = tileSpec(id);
  const { minW, minH } = dimensions(id);
  return (
    <div className="tileOptions">
      {!prefs && (
        <label>
          顯示器{" "}
          <select
            aria-label="顯示器"
            value={findDisplay(s.monitor).name}
            onChange={(e) => patchTile(id, { monitor: e.target.value, x: 16, y: 16 })}
          >
            {deskScreens.map((d, i) => (
              <option key={i} value={d.name}>
                {i + 1} · {d.name} · {Math.round(d.scale * 100)}%
              </option>
            ))}
          </select>
        </label>
      )}{" "}
      {prefs && id === "companion" && (
        <div className="edge">
          <button
            className="soft"
            aria-pressed={!s.bare}
            onClick={() => patchTile(id, { bare: !s.bare })}
          >
            顯示環境
          </button>
          <button
            className="soft"
            aria-pressed={!!s.sleep}
            onClick={() => patchTile(id, { sleep: !s.sleep })}
          >
            睡眠
          </button>
        </div>
      )}
      <div className="edge">
        {prefs ? (
          <label>
            外觀{" "}
            <select
              aria-label={ni[id] + "外觀"}
              value={s.skin ?? -1}
              onChange={(e) => patchTile(id, { skin: +e.target.value })}
            >
              <option value="-1">沿用收藏設定</option>
              <option value="0">跟隨最高階</option>
              {marks.map((m, i) => (
                <option key={m} disabled={i >= ownedTier(g, id)} value={i + 1}>
                  MK.{m}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <button
            className="soft"
            onClick={() =>
              patchTile(id, {
                x: 16,
                y: 16,
                width: livingSizes[id][0] * 78 - 6,
                height: livingSizes[id][1] * 78 - 6,
              })
            }
          >
            復位
          </button>
        )}
      </div>
      {[
        ["opacity", "不透明度", 25, 100],
        ["width", "寬度", minW, 1000],
        ["height", "高度", minH, 900],
      ]
        .filter(([key]) => prefs === (key === "opacity"))
        .map(([key, label, min, max]) => (
          <label key={key}>
            {label}
            <input
              aria-label={label}
              type="range"
              min={min}
              max={max}
              value={s[key]}
              onChange={(e) => patchTile(id, { [key]: +e.target.value })}
            />
            <output>
              {s[key]}
              {key === "opacity" ? "%" : " px"}
            </output>
          </label>
        ))}
      <div className="edge">
        {[
          ["locked", "鎖定位置"],
          ["pin", "置頂"],
          ["pass", "滑鼠穿透"],
        ]
          .filter(([key]) => prefs === (key !== "locked"))
          .map(([key, label]) => (
            <button
              key={key}
              className="soft"
              aria-pressed={!!s[key]}
              onClick={() => patchTile(id, { [key]: !s[key] })}
            >
              {label}
            </button>
          ))}
      </div>
    </div>
  );
}
function SystemOptions() {
  const { save, startup, bindingError, homeError } = useApp();
  return (
    <>
      <div className="row">
        <b className="spacer">編輯快捷鍵</b>
        <select
          aria-label="編輯快捷鍵"
          value={save.os.key}
          onChange={(e) => bindEdit(e.target.value)}
        >
          <option value="">停用</option>
          {Array.from("ABCDEFGHIJKLMNOPQRSTUVWXYZ", (key) => (
            <option value={key} key={key}>
              Ctrl + Alt + {key}
            </option>
          ))}
        </select>
      </div>
      {bindingError && <p role="alert">{bindingError}</p>}
      <div className="row">
        <b className="spacer">返回主介面</b>
        <select
          aria-label="返回快捷鍵"
          value={save.os.homeKey}
          onChange={(e) => bindEdit(e.target.value, false, true)}
        >
          <option value="">停用</option>
          {Array.from("ABCDEFGHIJKLMNOPQRSTUVWXYZ", (key) => (
            <option key={key} value={key}>
              Ctrl + Alt + {key}
            </option>
          ))}
        </select>
      </div>
      {homeError && <p role="alert">{homeError}</p>}
      <div className="row">
        <b className="spacer">桌面浮動控制器</b>
        <Op
          name="顯示控制器"
          on={!desktopState().hideCenter}
          click={() => changeDesktop({ hideCenter: !desktopState().hideCenter })}
        />
      </div>
      <div className="row">
        <b className="spacer">關閉主介面時</b>
        <select
          aria-label="關閉行為"
          value={save.os.quit ? "quit" : "tray"}
          onChange={(e) => desktopPreference({ quit: e.target.value === "quit" })}
        >
          <option value="tray">縮至系統匣</option>
          <option value="quit">完全結束</option>
        </select>
      </div>
      <div className="row">
        <b className="spacer">登入 Windows 時啟動</b>
        <Op
          name="開機啟動"
          on={!!startup}
          click={async () => {
            try {
              Ca({ startup: await W("startup", { enabled: !startup }) });
            } catch {
              toast("無法更新開機啟動");
            }
          }}
        />
      </div>
    </>
  );
}
function DesktopPanel({ g, prefs = false, open }) {
  useApp();
  const [choice, choose] = k.useState("");
  if (_e.intro) return <ModeIntro />;
  return (
    <>
      <button className="soft wide" onClick={() => open(prefs ? "desktop" : "desktopSettings")}>
        {prefs ? "桌面佈局" : "桌面設定"}
      </button>
      {prefs && (
        <>
          <p>運作模式 · 按一下系統匣圖示可返回</p>
          <div className="seg">
            {Object.entries(modes).map(([key, name]) => (
              <button
                key={key}
                aria-pressed={desktopState().mode === key}
                onClick={() => chooseMode(key)}
              >
                {name}
              </button>
            ))}
          </div>
          <PowerControls />
        </>
      )}
      {!prefs && (
        <>
          {" "}
          <ProfileControls />
          <div className="editorBar">
            <button className="dark" onClick={() => editDesktop(!editing)}>
              {editing ? "完成編輯" : "編輯桌面"}
            </button>
            <select
              aria-label="吸附方式"
              value={space().snapMode}
              onChange={(e) => changeSpace({ snapMode: e.target.value })}
            >
              <option value="smart">智慧吸附</option>
              <option value="free">自由定位</option>
              <option value="grid">網格吸附</option>
            </select>
            <button
              className="soft"
              disabled={!stackFor(space()).past.length}
              onClick={() => changeSpace({}, -1)}
            >
              復原
            </button>
            <button
              className="soft"
              disabled={!stackFor(space()).future.length}
              onClick={() => changeSpace({}, 1)}
            >
              重做
            </button>
            <button className="soft" onClick={arrangeSpace}>
              自動排列
            </button>
            <button className="soft" onClick={findMissing}>
              尋回元件
            </button>
            <button
              className="soft"
              onClick={() => {
                changeSpace({ checkpoint: snapshotSpace(space()) });
                toast("已記住工作空間配置");
              }}
            >
              記住配置
            </button>
            <button className="soft" onClick={() => changeSpace(space().checkpoint)}>
              還原配置
            </button>
            <button className="soft" onClick={() => tray("recover")}>
              恢復滑鼠
            </button>
          </div>
          <small>
            {editing
              ? "拖表面移動整組，四點拆出單件，箭頭縮放。Alt 暫停吸附，方向鍵微調。完成後恢復鎖定與穿透。"
              : "拖表面移動整組，右下四點拆出單件，按住 Alt 暫停吸附。右鍵選單可返回主介面。"}
          </small>
        </>
      )}
      <div className="tileRows">
        {allIds
          .filter((id) => unlocked(id, g))
          .map((id) => (
            <div key={id}>
              <div className="row">
                <Wd id={id} />
                <button
                  aria-expanded={choice === id}
                  className="spacer"
                  onClick={() => choose(choice === id ? "" : id)}
                >
                  {ni[id]} <small>{choice === id ? "−" : "＋"}</small>
                </button>
                {!prefs && (
                  <Op
                    name={ni[id]}
                    on={space().enabled.includes(id)}
                    click={() => toggleTile(id)}
                  />
                )}
              </div>
              {choice === id && <TileOptions id={id} g={g} prefs={prefs} />}
            </div>
          ))}
      </div>
      {prefs && (
        <>
          <SystemOptions />
          <button className="wide soft" onClick={quitDesktop}>
            儲存並完全結束
          </button>
        </>
      )}
    </>
  );
}

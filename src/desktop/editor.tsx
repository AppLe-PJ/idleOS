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
  changeSpace({ tiles: { ...tiles, [id]: { ...tiles[id], ...patch } } });
}
function dimensions(id) {
  if(id==="hub")return {minW:56,minH:56}
  const [w, h, mw = w, mh = h] = livingSizes[id];
  return { minW: mw * 68 - 2, minH: mh * 68 - 2 };
}
const changes = new Map<string, number>();
async function remember(id: string) {
  const epoch = generation;
  const pending = changes.get(id);
  if (pending) clearTimeout(pending);
  changes.delete(id);
  if (!tileList().includes(id)) return;
  const b: Bounds = await W("measure_tile", { id }).catch(() => null);
  if (!b || epoch !== generation || !tileList().includes(id) || !b.w || !b.h) return;
  const spec = tileSpec(id),
    prev = layoutOf(id, spec);
  if (prev.x === b.x && prev.y === b.y && prev.w === b.w && prev.h === b.h) return;
  patchTile(id, savedPosition(b));
}
function moved(id) {
  clearTimeout(changes.get(id));
  changes.set(
    id,
    setTimeout(() => remember(id), 250),
  );
}
async function finishMoves() {
  await Promise.all([...changes.keys()].map(remember));
}
function desktopPreference(patch) {
  Ca({ save: { ..._e.save, os: { ..._e.save.os, ...patch } } });
  saveNow();
}
async function bindEdit(key, initial = false,home=false) {
 const errorKey=home?"homeError":"bindingError"
  try {
    await W("bind_edit", { key,home });
    if (!initial) desktopPreference(home?{homeKey:key}:{key});
    Ca({ [errorKey]: "" });
  } catch {
    const message=(home?"返回":"編輯")+"快捷鍵註冊失敗，請改選其他鍵。仍可從系統匣恢復操作。"
    Ca({[errorKey]:message})
    if(!initial)toast(message)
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
function tray(action) {
  switch (action) {
    case "hub":
      expanded=false;changeDesktop({hideCenter:false,center:{}});changeMode("desktop");break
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
      const tiles = { ...space().tiles };
      for (const id of Object.keys(tiles)) tiles[id] = { ...tiles[id], pass: false };
      changeSpace({ tiles });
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
      present("desktop");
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
function gestureStart(e, resize) {
  if (e.button !== 0) return;
  e.preventDefault();
  W("gesture", { resize }).catch(() => {});
}
function Grip({ id }) {
  return (
    <div className="tileGrip" onPointerDown={(e) => gestureStart(e, false)}>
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
function TileOptions({ id, g }) {
  const s = tileSpec(id);
  const { minW, minH } = dimensions(id);
  return (
    <div className="tileOptions">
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
      {id === "companion" && (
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
        <button
          className="soft"
          onClick={() =>
            patchTile(id, {
              x: undefined,
              y: undefined,
              width: livingSizes[id][0] * 78 - 6,
              height: livingSizes[id][1] * 78 - 6,
            })
          }
        >
          復位
        </button>
      </div>
      {[
        ["opacity", "不透明度", 25, 100],
        ["width", "寬度", minW, 1000],
        ["height", "高度", minH, 900],
      ].map(([key, label, min, max]) => (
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
        ].map(([key, label]) => (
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
  const { save, startup, bindingError,homeError } = useApp();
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
      <div className="row"><b className="spacer">返回主介面</b><select aria-label="返回快捷鍵" value={save.os.homeKey} onChange={e=>bindEdit(e.target.value,false,true)}>
      <option value="">停用</option>{Array.from("ABCDEFGHIJKLMNOPQRSTUVWXYZ",key=><option key={key} value={key}>Ctrl + Alt + {key}</option>)}</select></div>
      {homeError&&<p role="alert">{homeError}</p>}
      <div className="row"><b className="spacer">桌面浮動控制器</b><Op name="顯示控制器" on={!desktopState().hideCenter} click={()=>changeDesktop({hideCenter:!desktopState().hideCenter})}/></div>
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
function DesktopPanel({ g }) {
  useApp();
  const [choice, choose] = k.useState("");
  if(_e.intro)return <ModeIntro/>
  return (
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
      <ProfileControls />
      <div className="editorBar">
        <button className="dark" onClick={() => editDesktop(!editing)}>
          {editing ? "完成編輯" : "編輯桌面"}
        </button>
        <button
          className="soft"
          aria-pressed={space().snap !== false}
          onClick={() => changeSpace({ snap: space().snap === false })}
        >
          網格吸附
        </button>
        <button
          className="soft"
          onClick={() => {
            const tiles = { ...space().tiles };
            for (const id of space().enabled)
              tiles[id] = { ...tiles[id], x: undefined, y: undefined };
            changeSpace({ tiles });
          }}
        >
          自動排列
        </button>
        <button className="soft" onClick={() => tray("recover")}>
          恢復滑鼠
        </button>
      </div>
      <small>
        {editing
          ? "拖動元件中央或右下角。完成後恢復鎖定與穿透設定。"
          : "選擇並行或桌面模式顯示。按住 Alt 拖曳可移動未鎖定元件。"}
      </small>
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
                <Op name={ni[id]} on={space().enabled.includes(id)} click={() => toggleTile(id)} />
              </div>
              {choice === id && <TileOptions id={id} g={g} />}
            </div>
          ))}
      </div>
      <SystemOptions />
      <button className="wide soft" onClick={quitDesktop}>
        儲存並完全結束
      </button>
    </>
  );
}

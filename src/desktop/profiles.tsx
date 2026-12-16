// All edits are autosaved within the active game slot. A profile never contains a game.
function createDesktop(slot) {
  const groups = [
    ["Creative", ["time", "task", "note", "launcher", "companion"], "balanced"],
    ["Gaming", [], "silent"],
    ["Focus", ["clock", "task", "companion"], "eco"],
    ["Idle", ["core", "processor", "storage", "research", "capacitor", "companion"], "balanced"],
    ["Ambient", ["time", "companion"], "minimal"],
    [
      "Custom",
      [...slot.boards.desk.visible, ...(slot.boards.desk.extras ?? [])],
      _e.save.power === "eco" ? "eco" : "balanced",
    ],
  ];
  const profiles = groups.map(([name, enabled, performance]) => ({
    name,
    enabled,
    performance,
    builtin: true,
    tiles: name === "Ambient" ? { companion: { opacity: 85 }, time: { opacity: 80 } } : {},
  }));
  return { mode: "dashboard", active: _e.save.power === "gaming" ? 1 : 5, profiles };
}
const space = () => desktopState().profiles[desktopState().active];
// Convert implicit V0.4.0 flow positions to fixed per-monitor offsets once.
// From this point adding a tile never runs the packing algorithm on its peers.
function anchorProfile(profile) {
  const tiles = { ...profile.tiles };
  const ids = profile.enabled.filter((id) => allIds.includes(id));
  const fallback = placeTiles(ids, profile);
  for (const id of ids) {
    const current = tiles[id] ?? {};
    const screen = findDisplay(current.monitor);
    tiles[id] = {
      ...current,
      x: current.x ?? fallback[id].x,
      y: current.y ?? fallback[id].y,
      monitor: current.monitor ?? screen.name,
    };
  }
  const snapMode =
    profile.snapMode ??
    (profile.snap === false ? "free" : profile.snap === true ? "grid" : "smart");
  const custom = ids.some(
    (id) => tiles[id].x !== fallback[id].x || tiles[id].y !== fallback[id].y || tiles[id].locked,
  );
  const result = grouped({
    ...profile,
    enabled: ids,
    tiles,
    snapMode,
    docked: profile.docked ?? custom,
  });
  return { ...result, checkpoint: profile.checkpoint ?? snapshotSpace(result) };
}
function snapshotSpace(p) {
  return { enabled: p.enabled, tiles: p.tiles, performance: p.performance, snapMode: p.snapMode };
}
function changeSpace(patch, direction = 0) {
  const d = desktopState(),
    p = space();
  let next = { ...p, ...patch };
  if (patch.enabled) next = anchorProfile(next);
  if (patch.tiles) next = grouped(next);
  if (patch.checkpoint || patch.name) {
    editHistory.set(next, stackFor(p));
  } else {
    const previous = recordEdit(p, next, direction);
    if (direction) {
      next = grouped({ ...p, ...snapshotSpace(previous) });
      editHistory.set(next, stackFor(p));
    }
  }
  changeDesktop({ profiles: d.profiles.map((old, i) => (i === d.active ? next : old)) });
}
function arrangeSpace() {
  const p = space(),
    tiles = { ...p.tiles },
    positions = placeTiles(p.enabled);
  for (const id of p.enabled)
    if (!tiles[id]?.locked) tiles[id] = { ...tiles[id], ...positions[id] };
  changeSpace({ tiles });
}
function findMissing() {
  const tiles = { ...space().tiles };
  for (const id of space().enabled) {
    const s = tileSpec(id),
      d = findDisplay(s.monitor),
      layout = layoutOf(id, s);
    tiles[id] = {
      ...tiles[id],
      monitor: d.name,
      x: (layout.x - d.left) / d.scale,
      y: (layout.y - d.top) / d.scale,
    };
  }
  changeSpace({ tiles });
  editDesktop(true);
  forceLayout();
}
async function activate(index) {
  const owner = gs();
  await finishMoves();
  if (owner !== gs() || !desktopState().profiles[index]) return;
  changeDesktop({ active: index });
}
function ProfileControls() {
  const d = desktopState(),
    p = space();
  const [action, setAction] = k.useState(""),
    [draft, setDraft] = k.useState("");
  const name = draft.trim(),
    invalid =
      !name ||
      d.profiles.some((x, i) => x.name === name && (action !== "重新命名" || i !== d.active));
  function commit() {
    if (action === "刪除") {
      if (!p.builtin)
        changeDesktop({ profiles: d.profiles.filter((_, i) => i !== d.active), active: 5 });
    } else if (action === "重新命名") {
      if (!p.builtin && !invalid) changeSpace({ name });
    } else if (!invalid) {
      const next =
        action === "複製"
          ? structuredClone(p)
          : { enabled: [], tiles: {}, performance: "balanced" };
      changeDesktop({
        profiles: [
          ...d.profiles,
          anchorProfile({ ...next, checkpoint: null, builtin: false, name }),
        ],
        active: d.profiles.length,
      });
    }
    setAction("");
  }
  return (
    <div className="profiles">
      <label>
        工作空間
        <select
          aria-label="工作空間"
          value={d.active}
          onChange={(e) => {
            setAction("");
            activate(+e.target.value);
          }}
        >
          {d.profiles.map((x, i) => (
            <option key={i} value={i}>
              {x.name}
            </option>
          ))}
        </select>
      </label>
      <div className="profileButtons">
        {["新增", "複製", "重新命名", "刪除"].map((label, i) => (
          <button
            className="soft"
            key={label}
            disabled={i >= 2 ? p.builtin : d.profiles.length >= 36}
            onClick={() => {
              setAction(label);
              setDraft(i === 1 ? p.name + " 副本" : i === 2 ? p.name : "");
            }}
          >
            {label}
          </button>
        ))}
      </div>
      {action && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            commit();
          }}
        >
          {action === "刪除" ? (
            <b>刪除「{p.name}」？</b>
          ) : (
            <input
              autoFocus
              aria-label="配置名稱"
              value={draft}
              maxLength={32}
              placeholder="配置名稱"
              onChange={(e) => setDraft(e.target.value)}
            />
          )}
          <button type="button" onClick={() => setAction("")}>
            取消
          </button>
          <button disabled={action !== "刪除" && invalid}>確認{action}</button>
        </form>
      )}
      <PowerControls />
    </div>
  );
}

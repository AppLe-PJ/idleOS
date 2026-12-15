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
function changeSpace(patch) {
  const d = desktopState();
  changeDesktop({ profiles: d.profiles.map((p, i) => (i === d.active ? { ...p, ...patch } : p)) });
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
        profiles: [...d.profiles, { ...next, builtin: false, name }],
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

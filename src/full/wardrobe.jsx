// A sample uses the same renderer as the board. Locked appearances stay local to the panel.
function SwatchFace({ id, n, g, size = 1, open }) {
  const [w, h, x = w, y = h] = livingSizes[id];
  const width = [x * 68 - 16, w * 78 - 18, (w + 1) * 80 - 20][size];
  const height = [y * 69 - 16, h * 78 - 18, (h + 1) * 79 - 20][size];
  return (
    <article
      className={"ex ex-" + id}
      data-mk={n}
      data-chassis={n}
      style={{ width, maxWidth: "100%", height, "--stage": n }}
      aria-label={ni[id] + " MK." + marks[n - 1]}
    >
      <div
        className="piece"
        ref={(el) => {
          if (el) el.inert = !open;
        }}
      >
        <Face id={id} n={n} g={g} open={open} />
      </div>
    </article>
  );
}
function Wardrobe({ g, open, close }) {
  const { selected, save, lab } = useApp();
  const board = (lab ? save.lab : save.main).boards[save.mode];
  const [id, choose] = k.useState(open ? selected : "core"),
    [n, inspect] = k.useState(look(g, id));
  const visible = board.visible.includes(id) || board.extras?.includes(id);
  const src = skinSource[id] ?? id,
    max = ownedTier(g, id);
  function wear(rank) {
    if (rank > max) return;
    patchGame({ skins: { ...g.skins, [id]: rank } });
    inspect(rank || max);
  }
  return (
    <section className="wardrobe">
      <div className="edge">
        <select
          aria-label="外觀元件"
          value={id}
          onChange={(e) => {
            const key = e.target.value;
            choose(key);
            inspect(look(g, key));
          }}
        >
          {allIds
            .filter((key) => key !== "mirror" || unlocked(key, g))
            .map((key) => (
              <option key={key} value={key}>
                {ni[key]}
              </option>
            ))}
        </select>
        <small>
          使用中 · MK.{marks[look(g, id) - 1]}
          {!g.skins[id] && "（跟隨）"}
        </small>
      </div>
      <div className="swatch">
        <SwatchFace id={id} n={n} g={g} />
      </div>
      <div className="seg">
        {marks.map((mark, i) => (
          <button
            key={mark}
            title={editions[i]}
            aria-pressed={i + 1 === n}
            onClick={() => inspect(i + 1)}
          >
            {mark}
            {i >= max && <span> ◦</span>}
          </button>
        ))}
      </div>
      <p>
        MK.{marks[n - 1]} · {editions[n - 1]}　
        {n > max
          ? "預覽中 · " +
            ni[src] +
            (src === "research" ? " 完成 " : src === "companion" ? " 親密度 " : " Lv.") +
            steps[src][n - 1] +
            (src === "research" ? " 項" : "") +
            " 解鎖"
          : "已收藏"}
      </p>
      <div className="seg">
        <button aria-pressed={!g.skins[id]} onClick={() => wear(0)}>
          跟隨最高階
        </button>
        <button disabled={n > max} aria-pressed={g.skins[id] === n} onClick={() => wear(n)}>
          套用外觀
        </button>
      </div>
      {open && (
        <div className="edge outfitTools">
          <button onClick={() => open(id === "clock" || id === "time" ? "timer" : "links")}>
            {id === "clock" || id === "time" ? "計時設定" : "連接設定"}
          </button>
          {visible && (
            <button
              onClick={() => {
                toggle(id);
                close();
              }}
            >
              隱藏{ni[id]}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
function ArtReview() {
  const { save, notice } = useApp(),
    g = save.main.game,
    prefs = save.sound;
  const [id, select] = k.useState(""),
    [rank, setRank] = k.useState(3),
    [size, setSize] = k.useState(1),
    [panel, open] = k.useState(null);
  const samples = id
    ? marks.map((_, i) => [id, i + 1])
    : orderLiving(allIds).map((key) => [key, rank]);
  return (
    <div
      className={"app art normal" + (prefs.reduced ? " reduced" : "")}
      data-appearance="living"
      data-motion={prefs.lightMotion ? "light" : "full"}
      style={{ "--tone": prefs.hue, "--zoom": 1 }}
    >
      <div className="artBar">
        <b>IDLE.OS　/　美術檢閱</b>
        <select value={id} aria-label="檢閱元件" onChange={(e) => select(e.target.value)}>
          <option value="">全部元件 · {allIds.length}</option>
          {allIds.map((key) => (
            <option key={key} value={key}>
              {ni[key]} · 六階
            </option>
          ))}
        </select>
        <select
          aria-label="檢閱階段"
          disabled={!!id}
          value={rank}
          onChange={(e) => setRank(+e.target.value)}
        >
          {marks.map((m, i) => (
            <option key={m} value={i + 1}>
              MK.{m} · {editions[i]}
            </option>
          ))}
        </select>
        <select aria-label="檢閱尺寸" value={size} onChange={(e) => setSize(+e.target.value)}>
          {["小型", "標準", "大型"].map((label, i) => (
            <option key={label} value={i}>
              {label}
            </option>
          ))}
        </select>
        <select aria-label="玻璃主題" onChange={(e) => preference({ hue: +e.target.value })}>
          {["瓷白", "薄荷", "暮紫", "杏桃"].map((label, i) => (
            <option key={label} value={[211, 159, 267, 28][i]}>
              {label}
            </option>
          ))}
        </select>
        <select
          aria-label="動態"
          onChange={(e) =>
            preference({
              reduced: e.target.value === "2",
              lightMotion: e.target.value === "1",
            })
          }
        >
          {["完整", "輕量", "關閉"].map((label, i) => (
            <option key={label} value={i}>
              {label}
            </option>
          ))}
        </select>
        <small>獨立試操作 · 不讀寫存檔</small>
      </div>
      <section className="artGrid" style={{ "--column": [240, 320, 400][size] + "px" }}>
        {samples.map(([key, n]) => (
          <div className="specimen" key={key + n}>
            <SwatchFace id={key} n={n} g={g} size={size} open={open} />
            <button onClick={() => select(id ? "" : key)}>
              {ni[key]}　/　MK.{marks[n - 1]}　↗
            </button>
          </div>
        ))}
      </section>
      {panel && <Panels panel={panel} open={open} close={() => open(null)} />}
      {notice && <div className="toast">{notice}</div>}
    </div>
  );
}
function launchArt(root) {
  const slot = profile();
  slot.game = {
    ...fixture(4, Date.now()),
    tech: techs.map((_, i) => i),
    core: 7,
    processor: 7,
    storage: 5,
    bond: 21,
    energy: 2350,
    data: 850,
    charge: 600,
    flower: 3,
    blooms: 4,
    crystals: 12,
    timer: { ...slot.game.timer, left: 1038 },
  };
  _e = {
    save: {
      version: 3,
      main: slot,
      lab: profile(),
      sound: { ...preferences, events: false },
      power: "normal",
      mode: "full",
    },
    lab: false,
    notice: "",
  };
  configureAudio(_e.save.sound);
  document.addEventListener("click", clicks);
  Jp();
  root.render(<ArtReview />);
}

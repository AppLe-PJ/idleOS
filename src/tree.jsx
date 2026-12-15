// IDs are topologically sorted. Repack visible nodes when filtering.
function treeLayout(nodes, cols) {
  const last = new Map(),
    rows = new Map();
  for (const n of nodes) {
    const row = 1 + Math.max(last.get(n.branch) ?? -1, ...n.deps.map((id) => rows.get(id) ?? -1));
    last.set(n.branch, row);
    rows.set(n.id, row);
  }
  const pos = (id) => [cols.indexOf(techs[id].branch) * 144 + 72, (rows.get(id) ?? 0) * 74 + 38];
  return { pos, rows, width: cols.length * 144, height: (1 + Math.max(0, ...rows.values())) * 74 };
}
function Tree({ g }) {
  const [id, set] = k.useState(g.job?.id ?? techs.find((n) => available(g, n.id))?.id ?? 0);
  const [filter, branch] = k.useState(-1),
    [query, search] = k.useState(""),
    [only, ready] = k.useState(false),
    [z, zoom] = k.useState(1);
  const drag = k.useRef([]),
    pan = k.useRef(null);
  const m = modifiers(g.tech),
    job = g.job,
    t = techs[id],
    owned = g.tech.includes(id);
  const name = (i) =>
    techs[i].branch === 7 && !available(g, i) && !g.tech.includes(i) ? "未辨識訊號" : techs[i].name;
  const can = (i) => available(g, i) && g.data >= techs[i].cost && job?.id !== i;
  const nodes = techs.filter(
    (n) =>
      (filter < 0 || n.branch === filter) &&
      (!only || can(n.id)) &&
      (name(n.id) + (name(n.id) === n.name ? n.detail : "")).includes(query.trim()),
  );
  const cols = [...new Set(nodes.map((n) => n.branch))].sort((a, b) => a - b);
  const { pos, rows, width, height } = treeLayout(nodes, cols);
  function reveal(i) {
    set(i);
    branch(techs[i].branch);
    search("");
    ready(false);
    requestAnimationFrame(() =>
      pan.current?.querySelector("[aria-pressed=true]")?.scrollIntoView({ block: "nearest" }),
    );
  }
  return (
    <>
      <div className="treeBar">
        <input
          type="search"
          placeholder="搜尋科技或效果"
          aria-label="搜尋科技"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
        <select aria-label="研究分支" value={filter} onChange={(e) => branch(+e.target.value)}>
          <option value={-1}>全部分支</option>
          {branches.map((b, i) => (
            <option value={i} key={b}>
              {b}
            </option>
          ))}
        </select>
        <button className={only ? "dark" : "soft"} onClick={() => ready(!only)}>
          可研究 {techs.filter((n) => can(n.id)).length}
        </button>
        <button title="縮小科技樹" onClick={() => zoom(Math.max(0.5, z - 0.125))}>
          −
        </button>
        {Math.round(z * 100)}%
        <button title="放大科技樹" onClick={() => zoom(Math.min(1.5, z + 0.125))}>
          ＋
        </button>
      </div>
      <p className="line">
        {fmt(g.data)} 資料 · 已完成 {g.tech.length} / {techs.length}
        <span className="spacer" />
        {job && (
          <button onClick={() => reveal(job.id)}>
            {name(job.id)} · 剩 {Math.ceil((job.end - g.at) / 60000)} 分{" "}
            <progress value={g.at - job.start} max={job.end - job.start} />
          </button>
        )}
      </p>
      <div
        className="pan universe"
        ref={pan}
        title="拖曳空白處平移"
        onPointerDown={(e) => {
          if (e.target.closest("button")) return;
          const el = e.currentTarget;
          el.setPointerCapture(e.pointerId);
          drag.current = [el.scrollLeft + e.clientX, el.scrollTop + e.clientY];
        }}
        onPointerMove={(e) => {
          const el = e.currentTarget;
          if (el.hasPointerCapture(e.pointerId))
            el.scrollTo(drag.current[0] - e.clientX, drag.current[1] - e.clientY);
        }}
      >
        {!nodes.length ? (
          <p>沒有符合的科技</p>
        ) : (
          <div className="map" style={{ width, height, zoom: z }}>
            <svg width={width} height={height} viewBox={"0 0 " + width + " " + height}>
              {nodes.flatMap((n) =>
                n.deps
                  .filter((d) => rows.has(d))
                  .map((d) => {
                    const [x, y] = pos(d),
                      [u, v] = pos(n.id);
                    return (
                      <path
                        key={n.id + "-" + d}
                        d={["M", x, y, "V", y + 37, "H", u, "V", v].join(" ")}
                        fill="none"
                        stroke={g.tech.includes(d) ? "#55be99" : "#cad4df"}
                        strokeWidth="1.5"
                      />
                    );
                  }),
              )}
            </svg>
            {cols.map((b, i) => (
              <small key={b} style={{ left: i * 144 }}>
                {branches[b]}
              </small>
            ))}
            {nodes.map((n) => {
              const i = n.id,
                [x, y] = pos(i),
                done = g.tech.includes(i),
                Icon = done ? Da : available(g, i) ? xo : ng;
              return (
                <button
                  key={i}
                  aria-pressed={id === i}
                  style={{ left: x - 62, top: y - 25 }}
                  className={done ? "learned" : can(i) ? "studyable" : "locked"}
                  onClick={() => set(i)}
                >
                  <Icon size={15} />
                  <span>
                    {name(i)}
                    <em>
                      {done
                        ? "已研究"
                        : job?.id === i
                          ? "研究中"
                          : g.queue.includes(i)
                            ? "排程 " + (1 + g.queue.indexOf(i))
                            : fmt(n.cost) + " 資料"}
                    </em>
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
      <div className="row decision">
        <div className="spacer">
          <b>{name(id)}</b> ·{" "}
          {t.seconds ? Math.ceil(t.seconds / 60 / (1 + m.science / 100)) + " 分" : "即時"}
          <small>{name(id) === t.name ? t.detail : "完成前置研究以解密"}</small>
          {t.deps.length > 0 && (
            <>
              前置{" "}
              {t.deps.map((i) => (
                <button
                  key={i}
                  className={g.tech.includes(i) ? "learned" : "soft"}
                  onClick={() => reveal(i)}
                >
                  {name(i)}
                </button>
              ))}
            </>
          )}
        </div>
        {!!m.queue && !owned && job?.id !== id && (
          <button
            className="soft"
            disabled={
              !t.deps.every((i) => g.tech.includes(i) || g.queue.includes(i) || job?.id === i)
            }
            onClick={() => dispatch({ type: "queue", id })}
          >
            {g.queue.includes(id) ? "移除本項及後續" : "加入排程"}
          </button>
        )}
        <button
          className="dark"
          disabled={!!job || !can(id)}
          onClick={() => dispatch({ type: "research", id })}
        >
          {owned ? "已完成" : job ? "研究中" : "研究 · " + t.cost}
        </button>
      </div>
      {!!g.queue.length && (
        <div className="treeBar">
          依序研究
          {g.queue.map((i) => (
            <button key={i} className="soft" onClick={() => reveal(i)}>
              {name(i)}
            </button>
          ))}
        </div>
      )}
    </>
  );
}

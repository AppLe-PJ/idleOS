// These three independent views only expose actions already in the timer and control panels.
const extraIds = ["time", "auto", "rebuild"],
  allIds = [...widgetIds, ...extraIds];
const livingSizes = {
  core: [4, 4, 3, 3],
  processor: [4, 3, 3, 2],
  companion: [4, 4, 3, 3],
  research: [4, 3, 3, 2],
  storage: [4, 3, 3, 3],
  task: [4, 3, 3, 2],
  capacitor: [4, 2, 3, 2],
  clock: [4, 2, 3, 2],
  mixer: [4, 2, 3, 2],
  signal: [2, 1, 2, 1],
  note: [1, 1],
  launcher: [1, 1],
  time: [4, 2, 3, 2],
  auto: [2, 2],
  rebuild: [2, 2],
  amplifier: [4, 2, 3, 2],
  synth: [4, 2, 3, 2],
  monitor: [4, 2, 3, 2],
  pulse: [2, 2],
  sorter: [1, 1],
  recycler: [1, 1],
  mirror: [2, 1],
};
const orderLiving = (ids) => Object.keys(livingSizes).filter((id) => ids.includes(id));
const surfaces = {
  core: Cell,
  processor: ProcessorSurface,
  storage: StorageSurface,
  clock: FocusSurface,
  companion: FriendSurface,
  capacitor: ReserveSurface,
};
const NewTask = fg,
  Todo = dg;
function ResearchSurface({ g, n, open }) {
  const job = g.job;
  const id = job?.id ?? techs.findIndex((t) => available(g, t.id)),
    tech = techs[id];
  const ratio = job
    ? (g.at - job.start) / (job.end - job.start)
    : tech
      ? Math.min(1, g.data / tech.cost)
      : 1;
  const ready = !job && tech && ratio >= 1;
  const paths = [
    "M4 22H236",
    "M4 24H54L94 9H148L186 24H236",
    "M4 25L60 10L120 25L180 10L236 25",
    "M4 22Q62 -6 120 22T236 22",
    "M4 20H55L80 5H160L185 20H236",
    "M4 22C80 55 160 -14 236 20",
  ];
  const nodes = k.useMemo(
    () =>
      times(5, (i) => (el) => {
        if (!el) return;
        const line = el.parentNode.firstElementChild,
          point = line.getPointAtLength((line.getTotalLength() * i) / 4);
        el.setAttribute("cx", point.x);
        el.setAttribute("cy", point.y);
      }),
    [n],
  );
  return (
    <div className="paper labFace">
      <button className="edge" title="開啟科技樹" onClick={() => open("tree")}>
        <h2>研究室</h2>
        <small>
          {g.tech.length} / {techs.length}　↗
        </small>
      </button>
      <div className="edge studyName">
        <b>{tech?.name ?? "全部研究完成"}</b>
        <small>
          {job
            ? Math.ceil((job.end - g.at) / 60000) + " 分"
            : tech
              ? fmt(Math.min(g.data, tech.cost)) + " / " + fmt(tech.cost)
              : "無限研究"}
        </small>
      </div>
      <svg className="constellation" viewBox="0 0 240 40" aria-hidden="true">
        <path d={paths[n - 1]} stroke="#e2deee" fill="none" strokeWidth="2.5" />
        <path
          d={paths[n - 1]}
          stroke="currentColor"
          fill="none"
          pathLength="1"
          strokeDasharray={ratio + " 1"}
          strokeWidth="2.5"
        />
        {times(5, (i) => (
          <circle
            key={i}
            ref={nodes[i]}
            r="3.6"
            fill={i / 4 <= ratio ? "currentColor" : "white"}
            stroke={i / 4 <= ratio ? "currentColor" : "#ccc6df"}
          />
        ))}
      </svg>
      <button
        className="violetAction"
        onClick={() =>
          ready ? dispatch({ type: "research", id }) : open(tech ? "tree" : "control")
        }
      >
        {ready ? "立即研究" : !tech ? "前往無限研究" : job ? "查看進度" : "查看科技樹"}
      </button>
    </div>
  );
}
function Scope({ sample, n }) {
  const [history, update] = k.useState([]);
  k.useEffect(() => update((old) => [...old.slice(-29), sample]), [sample]);
  return (
    <div className="paper scope">
      {["cpu", "ram"].map((key) => (
        <div key={key}>
          <div className="edge">
            <b>{key.toUpperCase()}</b>
            <span>{ho(sample[key])}</span>
          </div>
          {sample[key] != null ? (
            <svg viewBox="0 0 120 42" preserveAspectRatio="none" aria-hidden="true">
              <path
                d={history
                  .map((v, i) =>
                    v[key] == null
                      ? ""
                      : (i && history[i - 1][key] != null ? "L" : "M") +
                        (120 - (history.length - i - 1) * 4) +
                        " " +
                        (41 - v[key] * 0.4),
                  )
                  .join(" ")}
                stroke="currentColor"
                fill="none"
                vectorEffect="non-scaling-stroke"
                strokeLinejoin="round"
              />
            </svg>
          ) : (
            <small>{native ? "暫無樣本" : "僅限 Windows"}</small>
          )}
        </div>
      ))}
    </div>
  );
}
function BoostFace({ g, n }) {
  const on = g.at < g.boostUntil,
    locked = g.at < g.readyAt;
  const left = Math.max(0, Math.ceil(((on ? g.boostUntil : g.readyAt) - g.at) / 1000));
  const pieces = [4, 8, 12, 6, 3, 2][n - 1],
    p = 100 / pieces;
  return (
    <button
      className={"pulseFace paper" + (on ? " beating" : "")}
      disabled={locked}
      onClick={() => dispatch({ type: "boost" })}
      title="脈衝 · 30 秒雙倍產能"
    >
      <svg viewBox="-50 -50 100 100">
        <circle
          r="44"
          fill="none"
          stroke="currentColor"
          pathLength="100"
          strokeDasharray={p - 1.7 + " 1.7"}
          strokeLinecap="round"
        />
      </svg>
      <b>2×</b>
      <span>{locked ? (on ? "加速 " : "冷卻 ") + left + "s" : "開始加速"}</span>
    </button>
  );
}
function TaskSurface({ open }) {
  const { tasks } = So(),
    active = tasks.map((t, i) => (t.done ? -1 : i)).filter((i) => i >= 0),
    [recent, setRecent] = k.useState(null);
  k.useEffect(() => {
    if (recent === null) return;
    const t = setTimeout(() => setRecent(null), 500);
    return () => clearTimeout(t);
  }, [recent]);
  const indices = recent !== null && tasks[recent]?.done ? [recent, ...active] : active;
  return (
    <div className="paper listFace">
      <div className="edge">
        <h2>待辦事項</h2>
        <button onClick={() => open("task")}>全部 {tasks.length}　↗</button>
      </div>
      <div className="taskList">
        {indices.length ? (
          indices.slice(0, 6).map((i) => (
            <div key={i} onClick={() => setRecent(i)}>
              <Todo index={i} />
            </div>
          ))
        ) : (
          <span>{tasks.length ? "今天的任務都完成了。" : "今天想完成什麼？"}</span>
        )}
      </div>
      <NewTask />
    </div>
  );
}
function Satellite({ g, id, n, open }) {
  const active = policies.filter(([key, node]) => g.policy[key] && g.tech.includes(node)).length;
  const automatic = id === "auto";
  const path = [
    "M0 0C-32 -42 -32 42 0 0S32 42 0 0",
    "M0 -14H8a14 14 0 1 1 0 28H-8a14 14 0 1 1 0 -28Z",
    "M0 0L-10 -10Q-22 -18 -22 0T-10 10L10 -10Q22 -18 22 0T10 10Z",
    "M-8 -15H16Q24 -15 19 -6L8 15H-16Q-24 15 -19 6Z",
    "M-19 0C-9 -24 9 -24 19 0Q0 31 -19 0Z",
    "M0 -16a16 16 0 1 1 -.01 0Z",
  ][n - 1];
  return (
    <button
      className={"satFace paper " + (automatic && active ? "isBusy" : "")}
      onClick={() => open(automatic ? "control" : "reconstruction")}
      title={automatic ? "自動化管理" : "預覽系統重構"}
    >
      {automatic ? (
        <svg viewBox="-26 -20 52 40" stroke="currentColor" fill="none">
          <path pathLength="100" d={path} opacity=".26" />
          <path pathLength="100" d={path} strokeDasharray={active ? 12 + " 38" : "0 100"} />
        </svg>
      ) : (
        <Glyph kind="rebuild" level={n} />
      )}
      <b>{ni[id]}</b>
      <small>{automatic ? active + " 項運行" : g.cycles + " 次"}</small>
    </button>
  );
}
function Extras({ g, id, n, open, sample }) {
  const { note } = So();
  if (id === "task") return <TaskSurface open={open} />;
  if (id === "research") return <ResearchSurface g={g} n={n} open={open} />;
  if (id === "pulse") return <BoostFace g={g} n={n} />;
  if (id === "monitor") return <Scope sample={sample} n={n} />;
  if (id === "auto" || id === "rebuild") return <Satellite g={g} id={id} n={n} open={open} />;
  if (id === "time") {
    const d = new Date(g.at);
    return (
      <button className="timeFace" title="專注統計與時長" onClick={() => open("timer")}>
        <strong>
          {d.toTimeString().slice(0, 5)}
          <small>{d.toTimeString().slice(6, 8)}</small>
        </strong>
        <span>
          {d.toLocaleDateString("zh-TW", {
            month: "short",
            day: "numeric",
            weekday: "short",
          })}
        </span>
      </button>
    );
  }
  if (id in ds) {
    return (
      <button className={"utilityFace paper u-" + id} title={ds[id]} onClick={() => open(id)}>
        <Glyph kind={id} mini />
        <span>{ds[id]}</span>
        {id === "note" && note && (
          <>
            <i />
            <small>{note}</small>
          </>
        )}
      </button>
    );
  }
  if (id === "amplifier") {
    const active = g.ampUntil > g.at;
    const duration = modifiers(g.tech).time + (g.tech.includes(9) ? 90 : 45);
    return (
      <div className={"paper ampFace " + (active ? "isBusy" : "")}>
        <div className="edge">
          <h2>增幅器</h2>
          <b>×1.5 · {active ? Math.ceil((g.ampUntil - g.at) / 1000) : duration}s</b>
        </div>
        <svg viewBox="0 0 300 42" preserveAspectRatio="none">
          <path
            stroke="currentColor"
            fill="none"
            d={times(
              151,
              (i) =>
                (i ? "L" : "M") +
                i * 2 +
                " " +
                (21 +
                  Math.sin(i * (n + 1) * 0.08) * Math.sin((i * Math.PI) / 150) * (active ? 18 : 7)),
            ).join(" ")}
          />
        </svg>
        <button
          className="violetAction"
          disabled={active || !online(g, 5) || g.charge < ampCost(g)}
          onClick={() => dispatch({ type: "amplify" })}
        >
          {active ? "增幅中" : "消耗 " + ampCost(g) + " 電容能源"}
        </button>
      </div>
    );
  }
  if (id === "synth") {
    const price = 60 - modifiers(g.tech).craft;
    const sheet = [
      "M-27 0L0 -13L27 0L0 13Z",
      "M-25 0L-7 -12H25L7 0Z",
      "M-25 0L-12 -10H12L25 0L12 10H-12Z",
      "M-24 8L0 -13L24 8Z",
      "M-27 0Q0 -24 27 0Q0 24 -27 0Z",
      "M-25 -4L0 5L25 -4V3L0 12L-25 3Z",
    ][n - 1];
    return (
      <div className="paper synthFace">
        <svg viewBox="-32 -34 64 68" fill="currentColor" stroke="currentColor">
          {times(3, (i) => (
            <path
              key={i}
              d={sheet}
              transform={"translate(0 " + (i - 1) * (10 + n) + ")"}
              fillOpacity={0.12 + i * 0.1}
            />
          ))}
        </svg>
        <div>
          <h2>合成器</h2>
          <small>{price} 能源 ＋ 30 資料</small>
          <button
            className="violetAction"
            disabled={!online(g, 6) || !online(g, 7) || g.energy < price || g.data < 30}
            onClick={() => dispatch({ type: "craft" })}
          >
            合成 {yieldPerCraft(g)} 結晶
          </button>
        </div>
      </div>
    );
  }
  if (id === "mixer")
    return (
      <div className="paper blendFace" style={{ "--load": g.mix + "%" }}>
        <Modules id={id} g={g} />
      </div>
    );
  return (
    <div className={"paper linkFace " + (g.signal >= 0 && id === "signal" ? "received" : "")}>
      <Modules id={id} g={g} />
    </div>
  );
}
function Face({ id, g, n, open, sample = sd }) {
  const Widget = surfaces[id] ?? Extras;
  return <Widget id={id} g={g} n={n} open={open} s={stats(g)} sample={sample} />;
}
function LivingCard({ id, g, edit, open, sample }) {
  const n = look(g, id);
  return (
    <article
      className={"ex ex-" + id}
      data-testid={id}
      data-mk={n}
      data-chassis={n}
      aria-label={ni[id]}
      style={{ "--stage": n }}
    >
      <div
        className="piece"
        ref={(el) => {
          if (el) el.inert = edit;
        }}
      >
        <Face id={id} g={g} n={n} open={open} sample={sample} />
      </div>
      {edit ? (
        <div className="cover">
          {ni[id]}
          <button title={"隱藏" + ni[id]} onClick={() => toggle(id)}>
            −
          </button>
        </div>
      ) : (
        <button
          title={ni[id] + "外觀"}
          className="skinButton"
          onClick={() => {
            Ca({ selected: id });
            open("skins");
          }}
        >
          ···
        </button>
      )}
    </article>
  );
}

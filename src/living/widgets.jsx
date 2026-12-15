const Bolt = nu,
  Arrow = Qd,
  Pause = ig,
  Start = ug,
  Reset = t3,
  DataIcon = Kd;
function number(value) {
  return Math.floor(value).toLocaleString("en-US");
}
const times = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
function Raise({ game, unit }) {
  const price = cost(game, unit),
    limit = game[unit] >= maxLevel;
  return (
    <button
      className="raise"
      title={units[unit] + "升級 · " + number(price) + " 能源"}
      disabled={limit || game.energy < price}
      onClick={() => dispatch({ type: "upgrade", key: unit })}
    >
      <Arrow size={14} />
      {limit ? "已滿級" : unit === "storage" ? "擴充" : "升級"}
      {!limit && (
        <span>
          <Bolt size={12} />
          {fmt(price)}
        </span>
      )}
    </button>
  );
}
function Heading({ unit, g }) {
  return (
    <h2>
      {units[unit]}
      <small>Lv. {g[unit]}</small>
    </h2>
  );
}
function Cell({ g, s, n }) {
  const q = g.energy / s.energyCap;
  const ticks = [48, 60, 72, 84, 96, 120][n - 1];
  return (
    <div className="cell paper">
      <svg viewBox="-150 -150 300 300" className="cellRing" aria-hidden="true">
        <g className="part" transform="rotate(-90)">
          <circle r="125" fill="none" stroke="#e6f0ed" strokeWidth="8" />
          <circle
            r="125"
            fill="none"
            stroke="var(--live)"
            strokeWidth="8"
            pathLength="100"
            strokeDasharray={100 * q + " 100"}
            strokeLinecap="round"
          />
        </g>
        <g className="ringMarks">
          {times(ticks, (i) => (
            <path
              key={i}
              transform={"rotate(" + (360 * i) / ticks + ")"}
              d={"M0 -140v" + (i % (ticks / 12) === 0 ? 8 : 4)}
              stroke={i / ticks < q ? "#319b82" : "#c8d5d4"}
              strokeWidth={n < 3 ? 1.9 : 1.25}
              strokeLinecap="round"
            />
          ))}
        </g>
        {n >= 2 && (
          <circle
            r="115"
            stroke="var(--live)"
            fill="none"
            strokeOpacity=".36"
            strokeDasharray={["", "2 4", "52 8", "1 5", "24 4 1 4", "4 7"][n - 1]}
          />
        )}
        {n >= 3 && (
          <g className="satellites">
            {times(n - 2, (i) => (
              <circle
                key={i}
                cy="-115"
                r="2.6"
                fill="var(--live)"
                transform={"rotate(" + (360 * i) / (n - 2) + ")"}
              />
            ))}
          </g>
        )}
        <g transform={"rotate(" + 360 * q + ")"}>
          <circle cy="-125" r="6.5" fill="white" stroke="var(--live)" strokeWidth="3" />
        </g>
      </svg>
      <button
        className="tap"
        title={"點擊充能 · " + number(g.energy) + " / " + number(s.energyCap)}
        aria-label="點擊充能"
        onClick={() => dispatch({ type: "tap" })}
      >
        <Bolt size={20} fill="currentColor" />
        <Heading unit="core" g={g} />
        <strong>{fmt(g.energy)}</strong>
        <span className="speed">{q >= 1 ? "已滿載" : "+" + +s.input.toFixed(2) + " /s"}</span>
      </button>
      <Raise game={g} unit="core" />
    </div>
  );
}
// Dots are fixed in the SVG. Only the group drifts; load changes the wave height.
const Dots = k.memo(function Dots({ n, running, load }) {
  const cols = [28, 32, 36, 40, 44, 48][n - 1],
    rows = 13;
  return (
    <svg
      className={"field " + (running ? "flowing" : "")}
      viewBox="0 0 360 112"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <g>
        {times(cols + 6, (i) => {
          const x = ((i - 3) * 360) / cols,
            t = x / 360;
          const phase = t * Math.PI * 2;
          const wave =
            0.5 +
            0.5 *
              [
                Math.cos(phase),
                Math.sin(phase + 0.9),
                Math.cos(2 * phase),
                Math.sin(phase) * Math.cos(phase * 2),
                0.6 * Math.sin(phase * 2) + 0.4 * Math.sin(phase * 4),
                Math.cos(phase * 3) * Math.sin(phase / 2),
              ][n - 1];
          const height = (0.24 + 0.76 * load) * (10 + 46 * (1 - wave) + 31 * t);
          return (
            <g key={i} fill={running ? "#558ec9" : "#9daebf"}>
              {times(rows, (j) => {
                const f = j / (rows - 1);
                return (
                  <circle
                    key={j}
                    cx={x}
                    cy={110 - f * height}
                    r={(1.15 + 1.55 * f) * Math.min(1, 36 / cols)}
                    opacity={0.13 + 0.73 * f * f}
                  />
                );
              })}
            </g>
          );
        })}
      </g>
    </svg>
  );
});
function ProcessorSurface({ g, s, n }) {
  return (
    <div className="cpuFace paper">
      <Dots n={n} running={s.output > 0} load={g.mix / 100} />
      <div className="edge">
        <Heading unit="processor" g={g} />
        <button
          className="roundBtn"
          title={g.paused ? "恢復運算" : "暫停運算"}
          onClick={() => dispatch({ type: "pause" })}
        >
          {g.paused ? <Start size={15} /> : <Pause size={15} />}
        </button>
      </div>
      <div
        className="reading"
        title={
          "資料 " +
          number(g.data) +
          " / " +
          number(s.dataCap) +
          " · 耗電 " +
          (s.output * s.price).toFixed(1) +
          "/s"
        }
      >
        <strong>{fmt(g.data)}</strong>
        <span className="speed">
          {g.paused ? "已暫停" : s.output ? "+" + +s.output.toFixed(2) + " /s" : "已滿載"}
        </span>
      </div>
      <Raise game={g} unit="processor" />
    </div>
  );
}
function StorageSurface({ g, s, n }) {
  const count = [1, 2, 2, 3, 3, 4][n - 1];
  return (
    <div className="layers">
      {times(count, (i) => (
        <div
          className="sheet"
          key={i}
          style={{
            inset: (i * 14) / count + "px " + (count - i) * 3 + "% 0",
            backgroundColor: i % 2 ? "#e0e6f2" : "#d0daea",
          }}
        />
      ))}
      <div className="storeFace paper">
        <div className="edge">
          <Heading unit="storage" g={g} />
          <Raise game={g} unit="storage" />
        </div>
        {[
          ["能源", g.energy, s.energyCap, Bolt],
          ["資料", g.data, s.dataCap, DataIcon],
        ].map(([label, value, limit, Icon], i) => (
          <div
            className={"meter " + (i ? "bits" : "joules")}
            key={label}
            title={label + " " + ((100 * value) / limit).toFixed(1) + "%"}
          >
            <div className="edge">
              <span>
                <Icon size={14} />
                {label}
              </span>
              <b>
                {fmt(value)} <small>/ {fmt(limit)}</small>
              </b>
            </div>
            <div className="rail">
              <div style={{ width: (100 * value) / limit + "%" }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
function ReserveSurface({ g, s, n }) {
  const amount = Math.min(100 + modifiers(g.tech).mass, g.energy, s.reserve - g.charge);
  const release = Math.min(100 + modifiers(g.tech).mass, g.charge, s.energyCap - g.energy);
  const ticks = 6 + n * 2;
  return (
    <div className="reserveFace paper">
      {[-1, 1].map((side) => (
        <div key={side} className={"term " + (side === 1 ? "out" : "in")} aria-hidden="true">
          {times(ticks, (i) => (
            <span key={i} className={i / ticks < g.charge / s.reserve ? "charged" : ""} />
          ))}
        </div>
      ))}
      <button
        title={"儲能 " + fmt(amount)}
        aria-label="儲能"
        disabled={!amount || !online(g, 3)}
        onClick={() => dispatch({ type: "charge" })}
      >
        <span>+</span>儲能
      </button>
      <div className="reserveValue">
        <h2>電容器</h2>
        <strong>{fmt(g.charge)}</strong>
        <small>/ {fmt(s.reserve)}</small>
      </div>
      <button
        title={"釋放 " + fmt(release)}
        aria-label="釋放"
        disabled={!release || !online(g, 4)}
        onClick={() => dispatch({ type: "release" })}
      >
        <span>−</span>釋放
      </button>
    </div>
  );
}
function FocusSurface({ g, n }) {
  const t = g.timer,
    left = Math.ceil(t.end ? (t.end - g.at) / 1000 : t.left),
    fraction = 1 - left / (60 * t.minutes);
  const ref = k.useRef(null),
    [box, setBox] = k.useState([320, 150]);
  k.useLayoutEffect(() => {
    const obs = new ResizeObserver(([e]) => setBox([e.contentRect.width, e.contentRect.height]));
    obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  const [w, h] = box,
    rad = Math.min(w, h) * 0.5 - 6;
  return (
    <div ref={ref} className="focusFace paper">
      <svg className="pace" aria-hidden="true">
        {["#f4e8df", "var(--live)"].map((color, i) => (
          <rect
            key={i}
            x={6}
            y={6}
            rx={rad}
            width={Math.max(0, w - 12)}
            height={Math.max(0, h - 12)}
            fill="none"
            stroke={color}
            strokeWidth="3"
            pathLength="100"
            strokeLinecap="round"
            strokeDasharray={i ? fraction * 100 + " 100" : undefined}
          />
        ))}
        {n > 1 && (
          <rect
            x="12"
            y="12"
            width={w - 24}
            height={h - 24}
            rx={rad - 6}
            fill="none"
            pathLength="100"
            stroke="#ddb595"
            strokeOpacity=".8"
            strokeDasharray={["", "0.15 3", "0.1 1.9", "2 2", "0.12 1.13", "1 1"][n - 1]}
          />
        )}
      </svg>
      <div className="minutes">
        <label>
          專注
          <select
            aria-label="專注時長"
            value={t.minutes}
            disabled={!!t.end}
            onChange={(e) => dispatch({ type: "minutes", value: +e.target.value })}
          >
            {[1, 15, 25, 45].map((m) => (
              <option key={m} value={m}>
                {m} 分
              </option>
            ))}
          </select>
        </label>
        <strong>{mmss(left)}</strong>
        <small>
          {new Date(g.at).toTimeString().slice(0, 5)}　·　完成 {t.done} 回
        </small>
      </div>
      <div className="clockActions">
        <button
          className="startBtn"
          aria-label={t.end ? "暫停專注" : "開始專注"}
          onClick={() => dispatch({ type: "timer" })}
        >
          {t.end ? (
            <Pause size={18} fill="currentColor" />
          ) : (
            <Start size={19} fill="currentColor" />
          )}
        </button>
        <button title="重設計時" onClick={() => dispatch({ type: "resetTimer" })}>
          <Reset size={15} />
        </button>
      </div>
    </div>
  );
}
// Low, soft hills frame the original animated character without restyling its SVG.
function Meadow({ n }) {
  return (
    <svg viewBox="0 0 320 136" className="meadow" aria-hidden="true">
      <ellipse cx="160" cy="102" rx="138" ry="29" fill="#d5ede2" opacity=".45" />
      <path
        d="M18 104Q43 55 117 80T251 67Q293 69 303 104Q228 140 18 104"
        fill="#c8e9da"
        opacity=".74"
      />
      <path
        d="M18 104Q70 74 160 93T303 104Q232 140 93 124Q33 115 18 104"
        fill="#acdcca"
        opacity=".64"
      />
      <ellipse cx="160" cy="102" rx="53" ry="7.5" fill="#579880" opacity=".13" />
      {[-1, 1].map((side) => (
        <g key={side} transform={"translate(" + (160 + side * 101) + " 94) scale(" + side + " 1)"}>
          <path d="M0 0Q-37 -14 -27 -28Q-20 -34 0 0" fill="#87c8a9" />
          <path d="M0 0Q-7 -59 9 -53Q27 -48 0 0" fill="#a4d7b8" />
          <path d="M0 0Q24 -39 33 -26Q38 -13 0 0" fill="#73b999" />
          <path
            d="M0 0L7 -39M0 0L-17 -20M0 0L24 -20"
            stroke="#effffa"
            fill="none"
            strokeLinecap="round"
          />
        </g>
      ))}
      {times(2 + n, (i) => (
        <g
          key={i}
          transform={
            "translate(" +
            [80, 243, 216, 43, 111, 263, 196, 133][i] +
            " " +
            [96, 100, 90, 104, 110, 107, 116, 88][i] +
            ")"
          }
        >
          <path d="M0 5V-1" stroke="#619e82" />
          {times(5, (j) => (
            <ellipse
              key={j}
              transform={"rotate(" + j * 72 + ")"}
              cy="-3"
              rx="2.1"
              ry="3.1"
              fill={i % 3 === 2 ? "#fbdfb5" : "white"}
            />
          ))}
          <circle r="1.9" fill="#e8b361" />
        </g>
      ))}
    </svg>
  );
}
function FriendSurface({ g, n }) {
  const [message, say] = k.useState(""),
    timeout = k.useRef();
  k.useEffect(() => () => clearTimeout(timeout.current), []);
  function chat(value) {
    dispatch({ type: "pet" });
    say(value === "嗨" ? "嗨！今天也一起好好長大吧。" : reply(value, g));
    clearTimeout(timeout.current);
    timeout.current = setTimeout(() => say(""), 8000);
  }
  return (
    <div className="habitat">
      <div className="speech" aria-live="polite">
        {message ||
          (g.timer.end
            ? "我陪你一起專心。"
            : g.paused
              ? "休息一下，聽聽風吧。"
              : "今天也一起，慢慢累積能量吧！")}
      </div>
      <button
        className="pet"
        title={"小芽 · 好感 " + g.bond}
        aria-label="跟小芽打招呼"
        onClick={() => chat("嗨")}
      >
        <Meadow n={n} />
        <ClassicSprout mood={message ? "happy" : mood(g)} level={n} />
      </button>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const input = e.currentTarget.elements.namedItem("chat");
          chat(input.value.trim() || "嗨");
          input.value = "";
        }}
      >
        <input
          name="chat"
          aria-label="和小芽聊聊"
          placeholder="和小芽聊聊…"
          autoComplete="off"
          maxLength={80}
        />
        <button title="送出">
          <Arrow size={15} />
        </button>
      </form>
    </div>
  );
}

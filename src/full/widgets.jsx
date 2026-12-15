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
  const ticks = [0, 12, 24, 8, 16, 0][n - 1];
  return (
    <div className="cell paper">
      <svg viewBox="-150 -150 300 300" className="cellRing" aria-hidden="true">
        <g className="part" transform="rotate(-90)">
          <circle r="125" fill="none" stroke="#e6f0ed" strokeWidth={[6, 8, 8, 10, 7, 12][n - 1]} />
          <circle
            r="125"
            fill="none"
            stroke="var(--live)"
            strokeWidth={[6, 8, 8, 10, 7, 12][n - 1]}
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
              d={"M0 -140v" + (i % 2 === 0 ? 8 : 4)}
              stroke={i / ticks < q ? "#319b82" : "#c8d5d4"}
              strokeWidth={n < 3 ? 1.9 : 1.25}
              strokeLinecap="round"
            />
          ))}
        </g>
        {(n === 3 || n === 5) && (
          <circle
            r="114"
            stroke="var(--live)"
            strokeOpacity=".29"
            strokeWidth="2"
            pathLength="100"
            strokeDasharray={100 * q + " 100"}
            fill="none"
            transform="rotate(-90)"
          />
        )}
        <g transform={"rotate(" + 360 * q + ")"}>
          <circle cy="-125" r="6.5" fill="white" stroke="var(--live)" strokeWidth="3" />
        </g>
      </svg>
      <button
        className="tap"
        title="點擊充能"
        aria-label="點擊充能"
        onClick={() => dispatch({ type: "tap" })}
      >
        <Bolt size={20} fill="currentColor" />
        <Heading unit="core" g={g} />
        <strong>{fmt(g.energy)}</strong>
        <span className="speed">
          {!s.input ? "未連接" : q >= 1 ? "已滿載" : "+" + +s.input.toFixed(2) + " /s"}
        </span>
      </button>
      <Raise game={g} unit="core" />
      <small className="bigDetail">
        {Math.floor(q * 100)}% · 容量 {fmt(s.energyCap)}
      </small>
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
      <Dots n={n} running={s.output + s.recycling > 0} load={g.mix / 100} />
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
          ((s.output + s.recycling) * s.price).toFixed(1) +
          "/s"
        }
      >
        <strong>{fmt(g.data)}</strong>
        <span className="speed">
          {g.paused
            ? "已暫停"
            : s.output
              ? "+" + +s.output.toFixed(2) + " /s"
              : s.recycling
                ? "回收中"
                : g.data >= s.dataCap
                  ? "已滿載"
                  : !g.mix
                    ? "負載為零"
                    : !s.rate
                      ? "未連接"
                      : "等待能源"}
        </span>
      </div>
      <Raise game={g} unit="processor" />
      <small className="bigDetail">
        資料 {Math.floor((g.data / s.dataCap) * 100)}% · 耗能{" "}
        {+((s.output + s.recycling) * s.price).toFixed(2)}/s
      </small>
    </div>
  );
}
function StorageSurface({ g, s, n }) {
  const count = 2;
  return (
    <div className="layers">
      {times(count, (i) => (
        <div
          className="sheet"
          key={i}
          style={{
            inset: (i * 14) / count + "px " + (count - i) * 3 + "% 0",
            background:
              "linear-gradient(90deg," +
              (i ? "#91b9e4" : "#74cdb1") +
              " " +
              100 * (i ? g.data / s.dataCap : g.energy / s.energyCap) +
              "%,#e2e8f0 0)",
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
  const ticks = [6, 8, 10, 6, 8, 4][n - 1];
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
function FocusSurface({ g, n, open }) {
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
    rad = Math.max(6, Math.min(w, h) * 0.5 - 6);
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
        {n > 1 && n < 6 && (
          <rect
            x="12"
            y="12"
            width={Math.max(0, w - 24)}
            height={Math.max(0, h - 24)}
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
        <button className="timeRead" title="專注統計" onClick={() => open("timer")}>
          <strong>{mmss(left)}</strong>
        </button>
        <button className="clockInfo" title="計時設定" onClick={() => open("timer")}>
          {new Date(g.at).toTimeString().slice(0, 5)} · {t.done} 回
        </button>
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
      {n >= 5 && (
        <g>
          <path
            d="M86 111 Q103 99 157 105 T246 105 Q262 114 221 119 T115 119 Q78 118 86 111"
            fill="#91ced1"
          />
          <g className="ripples" fill="none" stroke="#e9faf8">
            <path d="M103 111h32m38 5h45M148 113h12m51-4h24" />
          </g>
        </g>
      )}
      {n === 6 && (
        <g fill="#7db999">
          {[1, -1].map((a) => (
            <g key={a} transform={"translate(" + (160 + a * 110) + " 99) scale(" + a + " 1)"}>
              <path d="M-17 -5Q-61 -83 -34 -87Q-18 -90 -17 -5" />
              <path d="M-19 -5Q-62 -53 -52 -60Q-37 -68 -19 -5" fill="#afdbac" />
              <path d="M-18 -6Q-24 -66 -34 -80" stroke="#ecf9e4" fill="none" />
            </g>
          ))}
        </g>
      )}
      {n >= 4 && n !== 5 && (
        <g className="gemsFloat">
          {[69, 249].map((x, i) => (
            <g key={x} transform={"translate(" + x + " " + (i ? 28 : 40) + ")"}>
              <path d="M0 -10L6 0L0 10L-6 0Z" fill="#95cdf0" />
              <path d="M0 -10L6 0L0 10Z" fill="#dbeefa" />
            </g>
          ))}
        </g>
      )}
      <ellipse cx="160" cy="102" rx="53" ry="7.5" fill="#579880" opacity=".13" />
      {n > 1 &&
        [-1, 1].map((side) => (
          <g
            key={side}
            transform={"translate(" + (160 + side * 101) + " 94) scale(" + side + " 1)"}
          >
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
      {n >= 3 &&
        times(2 + n, (i) => (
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
const Blossom = gg;
function FriendSurface({ g, n, open }) {
  const sleeping = tileId && currentFrame?.spec.sleep;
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
    <div
      className={
        "habitat " +
        (g.tech.includes(101) ? "starDust " : "") +
        (new Date(g.at).getHours() >= 18 || new Date(g.at).getHours() < 6 ? "evening" : "day")
      }
    >
      <div className="speech" aria-live="polite">
        {message ||
          (sleeping
            ? "讓我睡一下，晚點見。"
            : g.timer.end
              ? "我陪你一起專心。"
              : g.paused
                ? "休息一下，聽聽風吧。"
                : advice(g))}
      </div>
      <button
        className="pet"
        title="跟小芽打招呼"
        aria-label="跟小芽打招呼"
        onClick={() => chat(message ? "下一步" : "嗨")}
      >
        <Meadow n={n} />
        {g.flower >= 0 && (
          <span className="worn">
            <Blossom index={g.flower} />
          </span>
        )}
        <ClassicSprout
          mood={message ? "happy" : sleeping ? "sleepy" : mood(g)}
          level={Math.min(n, 2)}
        />
      </button>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const input = e.currentTarget.elements.namedItem("chat");
          chat(input.value.trim() || "嗨");
          input.value = "";
        }}
      >
        <button
          type="button"
          className="gardenLink"
          title="小芽花園"
          onClick={() => open("journal")}
        >
          <Blossom index={Math.max(0, g.flower)} />
        </button>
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

// The same 48-unit canvas is used at all ranks. Compact marks omit fine details.
const glyphPaths = {
  mixer: "M-16 -9H-10 M-2 -9H16 M-16 9H2 M10 9H16 M-6 -14V-4 M6 4V14",
  mirror: "M-4 17L4 -17 M-7 -10L-18 0L-10 8 M7 10L18 0L10 -8",
  task: "M-16 -1L-5 11L16 -12",
  note: "M-15 -16H15V5L4 16H-15Z M4 16V5H15 M-8 -6H7",
  launcher: "M-13 13L13 -13 M-6 -13H13V6",
  sorter: "M-17 -13H17 M-11 0H11 M-5 13H5",
  recycler: "M-14 -5A15 15 0 0 1 14 -5L15 -14 M14 5A15 15 0 0 1 -14 5L-15 14",
  monitor: "M-20 1H-11L-5 -13L4 14L10 1H20",
  clock: "M0 -17A17 17 0 1 1 -.1 -17 M0 -10V0L9 6",
  energy: "M-17 -7H17 M-17 7H17",
  data: "M-16 -12H16 M-16 0H16 M-16 12H16",
};
function markDots(n, draw) {
  return Array.from({ length: n }, (_, i) => <g key={i}>{draw(i)}</g>);
}
function Dot({ x = 0, y = 0, r = 2.25, ...props }) {
  return <circle cx={x} cy={y} r={r} fill="currentColor" stroke="none" {...props} />;
}
function Nucleus({ rank: n, ratio }) {
  return (
    <>
      <circle r="20" opacity=".24" />
      <circle
        r="20"
        transform="rotate(-90)"
        pathLength="100"
        strokeDasharray={100 * ratio + " 100"}
      />
      <g className="part">
        <circle
          r={n < 3 ? 12 : 14}
          strokeDasharray={[null, "16 3", "15 4", "4 4", "19 3", "1 5"][n - 1]}
        />
        {n > 2 && <circle r="9" opacity=".5" />}
      </g>
      <g className="geoSpin">
        {n > 1 &&
          markDots([0, 1, 3, 4, 6, 8][n - 1], (i) => (
            <g transform={"rotate(" + i * [0, 360, 120, 90, 60, 45][n - 1] + ")"}>
              {n >= 4 && <path d="M0 -17V-13" opacity=".7" />}
              <Dot y={n === 6 && i % 2 ? -9 : -20} r={n < 5 ? 2.4 : 1.8} />
            </g>
          ))}
      </g>
      <g className="part">
        <Dot r="7" opacity=".14" className="geoBeat" />
        <Dot r="4" />
      </g>
    </>
  );
}
function Matrix({ rank: n }) {
  const side = [3, 4, 5, 5, 6, 7][n - 1];
  return markDots(side * side, (i) => {
    const x = i % side,
      y = Math.floor(i / side),
      d = (side - 1) / 2;
    const phase = [
      x + y,
      x,
      Math.abs(x - d) + Math.abs(y - d),
      x - y,
      (x + y) % 2,
      Math.hypot(x - d, y - d),
    ][n - 1];
    const active = [
      x === y,
      x === 1 || y === 2,
      x === y || x + y === 4,
      phase === 0 || x === 2 || y === 2,
      phase === 1,
      Math.abs(phase - 2) < 0.6 || phase === 0,
    ][n - 1];
    return (
      <g transform={"translate(" + [(x / d - 1) * 16, (y / d - 1) * 16] + ")"}>
        <g className="part">
          <Dot
            r={(active ? 10 : 7.5) / side}
            opacity={active ? 1 : 0.34}
            className={active ? "geoBit geoHigh" : "geoBit"}
            style={{ animationDelay: (phase - 7) * 0.27 + "s" }}
          />
        </g>
      </g>
    );
  });
}
function Lamina({ rank: n }) {
  const count = [3, 4, 4, 5, 5, 6][n - 1];
  return markDots(count, (i) => {
    const y = (28 * i) / (count - 1) - 14;
    return (
      <g transform={"translate(0 " + y + ")"}>
        <g className="part">
          <g className="geoSlice" style={{ animationDelay: -i * 0.59 + "s" }}>
            <path
              d="M-19 3L-10 -3H19L10 3Z"
              fill="currentColor"
              fillOpacity={i === count - 1 ? 0.42 : 0.07}
              opacity={0.58 + (0.42 * i) / (count - 1)}
            />
            {n > 2 && (
              <path
                d={
                  n === 3
                    ? "M-6 3L3 -3"
                    : n === 4
                      ? "M-10 3L-1 -3 M1 3L10 -3"
                      : n === 5
                        ? "M-11 0H11"
                        : "M-7 0H7"
                }
                strokeDasharray={n === 6 ? "1 4" : undefined}
              />
            )}
            {n >= 5 && <Dot x={i % 2 ? -19 : 19} y={i % 2 ? -2 : 2} r="1.6" />}
          </g>
        </g>
      </g>
    );
  });
}
function Orbits({ rank: n }) {
  const count = [2, 3, 3, 4, 5, 6][n - 1];
  return (
    <g className="geoSpin">
      {markDots(count, (i) => (
        <g transform={"rotate(" + (360 * i) / count + ")"}>
          <g className="part">
            <circle cx={n < 3 ? 7 : 9} r={n < 3 ? 13 : 11} opacity={n > 4 ? 0.72 : 1} />
            {n > 2 && <Dot x="20" r="2.2" />}
          </g>
        </g>
      ))}
      {n > 3 && <Dot r="2.5" />}
    </g>
  );
}
function Seed({ rank: n, mood }) {
  return (
    <>
      <g className="geoSpin">
        {n > 1 &&
          markDots([0, 1, 3, 4, 6, 10][n - 1], (i) => (
            <g transform={"rotate(" + i * [0, 360, 120, 90, 60, 36][n - 1] + ")"}>
              {n < 4 ? (
                <Dot y="-19" r={n === 2 ? 2.8 : 2} />
              ) : (
                <path
                  d={
                    n === 4 ? "M-4 -19Q0 -22 4 -19" : n === 5 ? "M-3 -18L0 -22L3 -18" : "M0 -18V-21"
                  }
                />
              )}
            </g>
          ))}
      </g>
      <g className="part">
        <path
          className="geoSeed"
          fill="currentColor"
          fillOpacity=".18"
          d="M0 -15C9 -15 16 -7 16 1C16 11 9 15 0 15C-9 15 -16 11 -16 1C-16 -7 -9 -15 0 -15Z"
        />
        {n >= 3 && (
          <path d="M-8 9Q0 13 8 9" opacity=".5" strokeDasharray={n >= 5 ? "1 3" : undefined} />
        )}
        <g className="geoEyes">
          {mood === "happy" ? (
            <path d="M-8 1Q-5 -4 -2 1 M2 1Q5 -4 8 1" />
          ) : mood === "sleepy" ? (
            <path d="M-8 1Q-5 4 -2 1 M2 1Q5 4 8 1" />
          ) : mood === "focused" ? (
            <path d="M-7 0H-3M3 0H7" />
          ) : (
            <>
              <Dot x="-5" r="1.9" />
              <Dot x="5" r="1.9" />
            </>
          )}
        </g>
      </g>
    </>
  );
}
function GeometryShape({ kind, rank, ratio, mood, mini }) {
  switch (kind) {
    case "core":
      return <Nucleus rank={rank} ratio={ratio} />;
    case "processor":
      return <Matrix rank={rank} />;
    case "storage":
      return <Lamina rank={rank} />;
    case "research":
      return <Orbits rank={rank} />;
    case "companion":
      return <Seed rank={rank} mood={mood} />;
    case "capacitor":
      return (
        <>
          {[-1, 1].map((s) => (
            <g key={s} transform={"scale(" + s + " 1)"}>
              <path
                d="M3 -17A17 17 0 0 1 3 17Z"
                fill="currentColor"
                fillOpacity={0.06 + 0.46 * ratio}
              />
              {!mini && <path d="M8 -10Q20 0 8 10" />}
            </g>
          ))}
        </>
      );
    case "amplifier":
      return (
        <>
          <Dot />
          {[-1, 1].map((s) => (
            <g key={s} transform={"scale(" + s + " 1)"}>
              {markDots(mini ? 2 : 3, (i) => (
                <path
                  className="geoWave"
                  style={{ animationDelay: -2 + i * 0.32 + "s" }}
                  transform={"scale(" + (0.37 + i * (mini ? 0.6 : 0.31)) + ")"}
                  d="M12 -16Q29 0 12 16"
                  vectorEffect="non-scaling-stroke"
                  strokeWidth="1.35"
                />
              ))}
            </g>
          ))}
        </>
      );
    case "synth":
      return (
        <g className="geoSpin">
          {[-32, 32].map((a) => (
            <path
              key={a}
              transform={"rotate(" + a + ")"}
              d="M0 -21L12 -4L8 12L0 21L-12 4L-8 -12Z"
              fill="currentColor"
              fillOpacity=".1"
            />
          ))}
        </g>
      );
    case "signal":
      return (
        <>
          <Dot y="14" r="3" />
          {markDots(3, (i) => (
            <path
              d={
                "M-" +
                (6 + i * 6) +
                " " +
                (6 - i * 6) +
                "q" +
                (6 + i * 6) +
                " -" +
                (5 + i * 5) +
                " " +
                (12 + i * 12) +
                " 0"
              }
              className="geoWave"
              style={{ animationDelay: -2 + i * 0.32 + "s" }}
            />
          ))}
        </>
      );
    case "pulse":
      return (
        <g className="geoSpin">
          <circle r="21" pathLength="100" strokeDasharray="8 4.5" />
        </g>
      );
    case "automation":
      return (
        <>
          <path d="M-15 10L0 -13L15 10Z" />
          <Dot x="-15" y="10" r="5" />
          <Dot y="-13" r="5" />
          <Dot x="15" y="10" r="5" />
        </>
      );
    case "rebuild":
      return markDots(4, (i) => (
        <g transform={"rotate(" + i * 90 + ")"}>
          <rect
            className="geoBlock"
            x="2"
            y="2"
            width="14"
            height="14"
            rx="2"
            fill="currentColor"
            fillOpacity=".12"
          />
        </g>
      ));
    default:
      return <path d={glyphPaths[kind]} />;
  }
}
const Glyph = k.memo(function Glyph({
  kind,
  level = 1,
  ratio = 1,
  mood,
  mini = false,
  extra = "",
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="-24 -24 48 48"
      width={mini ? 16 : 40}
      height={mini ? 16 : 40}
      fill="none"
      stroke="currentColor"
      strokeWidth={mini ? 3.6 : 1.65}
      strokeLinecap="round"
      strokeLinejoin="round"
      data-glyph={kind}
      data-chassis={mini ? undefined : level}
      style={{
        "--period": [18, 15, 12, 20, 16, 10][level - 1] + "s",
        "--tempo": 4.8 - level * 0.36 + "s",
      }}
      className={"glyph " + extra + (mini ? " glyphMini" : "")}
    >
      <GeometryShape kind={kind} rank={level} ratio={ratio} mood={mood} mini={mini} />
    </svg>
  );
});
function StyledIcon({ kind, classic, size = 16 }) {
  return useApp().save.sound.appearance === "classic" ? (
    k.createElement(classic, { size })
  ) : (
    <Glyph kind={kind} mini />
  );
}
function AppearanceSwitch() {
  const { appearance, living } = useApp().save.sound;
  return (
    <div className="seg" role="group" aria-label="設備外觀">
      {["living", "geometry", "classic"].map((mode, i) => (
        <button
          key={mode}
          aria-pressed={(living ? "living" : appearance) === mode}
          onClick={() =>
            preference(mode === "living" ? { living: true } : { living: false, appearance: mode })
          }
        >
          {["生活", "幾何", "經典"][i]}
        </button>
      ))}
    </div>
  );
}
function GeometricOnly(props) {
  return useApp().save.sound.appearance === "geometry" ? <Glyph {...props} /> : null;
}
function CatalogIcon({ kind, level, label }) {
  return useApp().save.sound.appearance === "classic" ? (
    label
  ) : (
    <Glyph kind={kind} level={level} extra={kind} />
  );
}

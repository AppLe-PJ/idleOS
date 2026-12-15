// Shared mounting space. Keep the underlying V0.2 machine and its animations.
function Chassis({ kind, level }) {
  const id = k.useId();
  if (level < 4) return null;
  const friend = kind === "companion",
    chip = kind === "processor",
    rack = kind === "storage";
  const ink = friend ? "#60b59e" : chip ? "#4f97ed" : rack ? "#7c90ad" : "#23b394";
  const center = rack
    ? "translate(90 74) scale(.94 1)"
    : friend
      ? "translate(105 75)"
      : "translate(100 76)";
  const crystal = "url(#" + id + ")";
  const count = friend ? 4 : rack ? 6 : chip ? 8 : 10;
  return (
    <g transform={center} strokeLinejoin="round" data-chassis={level}>
      <defs>
        <linearGradient id={id} x2=".72" y2="1">
          <stop stopColor="white" />
          <stop offset=".58" stopColor={ink} stopOpacity=".55" />
          <stop offset="1" stopColor={ink} />
        </linearGradient>
      </defs>
      {level === 4 ? (
        <g className="part" fill={crystal} stroke={ink} strokeWidth="1.6">
          {[-1, 1].map((d) => (
            <g key={d} transform={"scale(" + d + " 1)"}>
              <path
                d={
                  friend
                    ? "M53 5Q106 -52 91 -4Q78 21 53 17Q80 42 54 34Z"
                    : chip
                      ? "M48 -37H78L88 -24V22L75 33H52L68 16V-16Z"
                      : rack
                        ? "M51 -51L76 -36V34L51 54V39L64 28V-25L51 -37Z"
                        : "M25 -61A68 68 0 0 1 25 61L54 32L72 0L54 -32Z"
                }
              />
              <path
                className="signalDash"
                d="M84 -27V27"
                strokeWidth="4"
                strokeDasharray="5 6"
                fill="none"
              />
            </g>
          ))}
        </g>
      ) : level === 5 ? (
        <g className="part">
          <path
            stroke={ink}
            strokeWidth="2"
            fill={crystal}
            fillOpacity=".18"
            d={
              friend
                ? "M-47 -38L-66 -65L-22 -46L0 -65L22 -46L66 -65L47 -38Z"
                : rack
                  ? "M0 -68L82 -31V32L0 68L-82 32V-31Z"
                  : chip
                    ? "M-46 -59H46L79 -26V23L44 57H-44L-79 23V-26Z"
                    : "M0 -70L84 0L0 70L-84 0Z"
            }
          />
          <g className="prisms">
            {Array.from({ length: count }, (_, i) => (
              <g key={i} transform={"rotate(" + (i * 360) / count + ") translate(0 -58)"}>
                <path d="M-8 0L0 -12L8 0L0 7Z" fill={crystal} stroke={ink} />
                <path d="M0 -12V6L8 0Z" fill="white" opacity=".6" />
              </g>
            ))}
          </g>
        </g>
      ) : (
        <g className="part">
          <ellipse
            rx="90"
            ry="52"
            fill="none"
            stroke={ink}
            strokeWidth="2"
            strokeDasharray="2 9"
            className="signalDash"
          />
          {[-1, 1].map((d) => (
            <g key={d} transform={"scale(" + d + " 1)"} fill={crystal} stroke={ink}>
              {Array.from({ length: friend ? 4 : rack ? 5 : 3 }, (_, i) => (
                <path
                  key={i}
                  className="fin"
                  transform={"translate(0 " + i * 15 + ")"}
                  style={{ animationDelay: i * 0.2 + "s" }}
                  d={
                    chip
                      ? "M52 -31H94L83 -21H62Z"
                      : rack
                        ? "M62 -39L84 -45L82 -33L62 -29Z"
                        : friend
                          ? "M48 -8Q72 -40 99 -44Q85 -9 48 0Z"
                          : "M45 -28L92 -53L79 -29L52 -11Z"
                  }
                />
              ))}
            </g>
          ))}
          <ellipse cy="-53" rx="43" ry="10" stroke={ink} fill="none" strokeWidth="4" />
          <circle r="7" cy="-53" fill={crystal} stroke="white" strokeWidth="2" />
        </g>
      )}
    </g>
  );
}
function ResearchGlyph({ level }) {
  return (
    <svg viewBox="-12 -12 24 24" fill="none" stroke="#8352bc" strokeWidth="1.6">
      {level === 4 ? (
        <path d="M0 -10L9 -5V5L0 10L-9 5V-5Z M0 -4V4M-4 0H4" />
      ) : level === 5 ? (
        <path d="M-10 -3L-5 -9H5L10 -3L0 10Z M-10 -3H10M-5 -9L0 10L5 -9" />
      ) : (
        [0, 60, 120].map((d) => <ellipse key={d} rx="11" ry="4" transform={"rotate(" + d + ")"} />)
      )}
    </svg>
  );
}

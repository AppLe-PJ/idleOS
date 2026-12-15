function Reactor({ level: a, ratio: i }) {
  if (useApp().save.sound.appearance === "geometry")
    return c.jsx(Glyph, { kind: "core", level: a, ratio: i, extra: "machine" });
  return c.jsx(ClassicReactor, { level: a, ratio: i });
}
function ClassicReactor({ level: a, ratio: i }) {
  const r = k.useId(),
    o = (f) => "url(#" + r + f + ")";
  return c.jsxs("svg", {
    viewBox: "0 0 200 152",
    className: "machine reactor",
    "aria-hidden": "true",
    children: [
      c.jsxs("defs", {
        children: [
          c.jsx("radialGradient", {
            id: r + "a",
            cx: ".33",
            cy: ".18",
            r: ".88",
            children: ["#edfff8", "#8fffdc", "#2ed5aa", "#0cab92", "#96fce4"].map((f, h) =>
              c.jsx("stop", { offset: [0, 0.33, 0.62, 0.87, 1][h], stopColor: f }, h),
            ),
          }),
          c.jsxs("linearGradient", {
            id: r + "b",
            x2: ".2",
            y2: "1",
            children: [
              c.jsx("stop", { stopColor: "#f3fffe" }),
              c.jsx("stop", { offset: ".6", stopColor: "#c9f2e6" }),
              c.jsx("stop", { offset: ".84", stopColor: "#84c2b1" }),
              c.jsx("stop", { offset: "1", stopColor: "#e2fff3" }),
            ],
          }),
          c.jsxs("radialGradient", {
            id: r + "s",
            children: [
              c.jsx("stop", { stopColor: "#43b99e", stopOpacity: ".35" }),
              c.jsx("stop", {
                offset: "1",
                stopColor: "#56c9ab",
                stopOpacity: "0",
              }),
            ],
          }),
        ],
      }),
      c.jsx("ellipse", {
        cx: "100",
        cy: "142",
        rx: "60",
        ry: "9",
        fill: o("s"),
      }),
      c.jsxs("g", {
        className: "part",
        children: [
          c.jsx("circle", {
            cx: "100",
            cy: "73",
            r: "66",
            fill: "none",
            stroke: "#d8eee8",
            strokeWidth: "4",
            strokeDasharray: "1 4",
          }),
          c.jsx("circle", {
            cx: "100",
            cy: "73",
            r: "66",
            pathLength: "100",
            transform: "rotate(-90 100 73)",
            strokeDasharray: i * 100 + " 100",
            stroke: "#34c79f",
            strokeWidth: "4",
            strokeLinecap: "round",
            fill: "none",
          }),
          a > 1 &&
            c.jsx("ellipse", {
              cx: "100",
              cy: "73",
              rx: "86",
              ry: "38",
              transform: "rotate(-27 100 73)",
              stroke: "#65d9bc",
              fill: "none",
              strokeWidth: "4",
            }),
        ],
      }),
      c.jsxs("g", {
        className: "part",
        children: [
          c.jsx("circle", {
            cx: "100",
            cy: "73",
            r: "55",
            fill: o("b"),
            stroke: "#afe6d9",
          }),
          c.jsx("circle", {
            cx: "100",
            cy: "73",
            r: "49",
            fill: o("a"),
            stroke: "white",
            strokeWidth: "2",
          }),
          c.jsx("path", {
            d: "M60 64Q68 28 106 30Q123 31 129 43Q87 36 60 64",
            fill: "white",
            opacity: ".66",
          }),
          a >= 3 &&
            c.jsxs("g", {
              className: "rotate",
              children: [
                c.jsx("path", {
                  d: "M100 25L143 49V97L100 121 57 97V49Z",
                  stroke: "white",
                  fill: "#00987d",
                  fillOpacity: ".34",
                }),
                Array.from({ length: 6 }, (f, h) =>
                  c.jsx(
                    "path",
                    {
                      d: "M100 25l22 35-22 12-22-12Z",
                      stroke: "#ecfffa",
                      fill: "#52fee8",
                      opacity: ".48",
                      transform: "rotate(" + h * 60 + " 100 73)",
                    },
                    h,
                  ),
                ),
              ],
            }),
          c.jsx("path", {
            d: "M108 43L79 77H98L91 103L122 68H103Z",
            fill: "white",
            stroke: "white",
            strokeLinejoin: "round",
            strokeWidth: "4",
          }),
        ],
      }),
      c.jsxs("g", {
        className: "part",
        children: [
          a > 1 &&
            c.jsx("path", {
              d: "M14 73a86 38 0 0 0 172 0",
              transform: "rotate(-27 100 73)",
              stroke: "#7aecce",
              fill: "none",
              strokeWidth: "4",
            }),
          a > 2 &&
            c.jsx("ellipse", {
              cx: "100",
              cy: "73",
              rx: "89",
              ry: "43",
              transform: "rotate(34 100 73)",
              fill: "none",
              stroke: "#40bcab",
              strokeDasharray: "4 6",
            }),
          c.jsxs("g", {
            fill: "#53dbb9",
            className: "orbiting",
            children: [
              c.jsx("circle", { cx: "37", cy: "28", r: "3" }),
              c.jsx("circle", { cx: "164", cy: "113", r: "2.5" }),
              c.jsx("path", { d: "M168 28q0 8 7 8-7 0-7 8 0-8-7-8 7 0 7-8" }),
            ],
          }),
        ],
      }),
      c.jsx(Chassis, { kind: "core", level: a }),
    ],
  });
}
function Chip({ level: a }) {
  if (useApp().save.sound.appearance === "geometry")
    return c.jsx(Glyph, { kind: "processor", level: a, extra: "machine" });
  return c.jsx(ClassicChip, { level: a });
}
function ClassicChip({ level: a }) {
  const i = k.useId();
  return c.jsxs("svg", {
    className: "machine",
    viewBox: "0 0 200 152",
    "aria-hidden": "true",
    children: [
      c.jsxs("defs", {
        children: [
          c.jsxs("linearGradient", {
            id: i + "face",
            x2: ".6",
            y2: "1",
            children: [
              c.jsx("stop", { stopColor: "#d9f4ff" }),
              c.jsx("stop", { offset: ".44", stopColor: "#90cbff" }),
              c.jsx("stop", { offset: "1", stopColor: "#5090ee" }),
            ],
          }),
          c.jsxs("linearGradient", {
            id: i + "rim",
            children: [
              c.jsx("stop", { stopColor: "#85b7f4" }),
              c.jsx("stop", { offset: ".16", stopColor: "#d9fbff" }),
              c.jsx("stop", { offset: ".52", stopColor: "#699de0" }),
              c.jsx("stop", { offset: ".9", stopColor: "#4876ca" }),
              c.jsx("stop", { offset: "1", stopColor: "#96caff" }),
            ],
          }),
          c.jsxs("radialGradient", {
            id: i + "shadow",
            children: [
              c.jsx("stop", { stopColor: "#4168ca", stopOpacity: ".36" }),
              c.jsx("stop", {
                offset: "1",
                stopColor: "#5895e2",
                stopOpacity: "0",
              }),
            ],
          }),
        ],
      }),
      c.jsx("ellipse", {
        cx: "100",
        cy: "127",
        rx: "83",
        ry: "21",
        fill: "url(#" + i + "shadow)",
      }),
      c.jsx("g", {
        className: "part",
        children: [0, 1].map((r) =>
          c.jsx(
            "g",
            {
              transform: r ? "translate(200) scale(-1 1)" : "",
              children: [0, 1, 2, 3, 4].map((o) =>
                c.jsxs(
                  "g",
                  {
                    transform: "translate(" + o * 10 + " " + o * 5 + ")",
                    children: [
                      c.jsx("path", {
                        d: "M48 76L26 88v12l-13 7",
                        stroke: "#bdd7f7",
                        fill: "none",
                        strokeWidth: "1.8",
                      }),
                      c.jsx("circle", {
                        cx: "13",
                        cy: "107",
                        r: "2.5",
                        fill: "#92baff",
                      }),
                      c.jsx("path", {
                        d: "M48 76L26 88v12l-13 7",
                        stroke: "#408bef",
                        fill: "none",
                        strokeDasharray: "5 50",
                        className: "signalDash",
                      }),
                    ],
                  },
                  o,
                ),
              ),
            },
            r,
          ),
        ),
      }),
      [...Array(a + 1)].map((r, o) =>
        c.jsx(
          "g",
          {
            transform: "translate(100 " + (87 - o * (33 / a)) + ") scale(1 .57) rotate(45)",
            children: c.jsxs("g", {
              className: "part",
              children: [
                c.jsx("rect", {
                  x: "-43",
                  y: "-43",
                  width: "103",
                  height: "103",
                  rx: "18",
                  fill: "url(#" + i + "rim)",
                }),
                c.jsx("rect", {
                  x: "-51",
                  y: "-51",
                  width: "102",
                  height: "102",
                  rx: "17",
                  fill: "url(#" + i + "face)",
                  stroke: "white",
                  strokeWidth: "2.6",
                }),
                c.jsx("rect", {
                  x: "-43",
                  y: "-43",
                  width: "86",
                  height: "86",
                  rx: "13",
                  fill: "#468eed",
                  fillOpacity: ".4",
                  stroke: "#ddf4ff",
                  strokeWidth: "2",
                }),
                o === a &&
                  Array.from({ length: (a + 1) ** 2 }, (f, h) => {
                    const m = 60 / (a + 1);
                    return c.jsx(
                      "rect",
                      {
                        x: -28 + (h % (a + 1)) * m,
                        y: -28 + Math.floor(h / (a + 1)) * m,
                        width: m - 4,
                        height: m - 4,
                        rx: m * 0.17,
                        fill: "white",
                        className: a > 1 ? "twinkle" : "",
                        style: { animationDelay: h * 0.12 + "s" },
                      },
                      h,
                    );
                  }),
              ],
            }),
          },
          o,
        ),
      ),
      c.jsx(Chassis, { kind: "processor", level: a }),
    ],
  });
}

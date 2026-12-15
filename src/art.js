function EngineArt({ level: a }) {
  if (useApp().save.sound.appearance === "geometry")
    return c.jsx(Glyph, { kind: "storage", level: a });
  return c.jsx(ClassicEngineArt, { level: a });
}
function ClassicEngineArt({ level: a }) {
  const i = k.useId(),
    [r, o, f] = ["#f5fcff", "#a9bfdc", "#456585"],
    h = (m) => "url(#" + i + m + ")";
  return c.jsxs("svg", {
    className: "engineArt " + (a > 1 ? "running" : ""),
    viewBox: "0 0 180 150",
    "aria-hidden": "true",
    children: [
      c.jsxs("defs", {
        children: [
          c.jsxs("linearGradient", {
            id: i + "face",
            x2: ".8",
            y2: "1",
            children: [
              c.jsx("stop", { stopColor: "#fff" }),
              c.jsx("stop", { offset: ".48", stopColor: r }),
              c.jsx("stop", { offset: "1", stopColor: o }),
            ],
          }),
          c.jsxs("linearGradient", {
            id: i + "edge",
            children: [
              c.jsx("stop", { stopColor: o }),
              c.jsx("stop", { offset: ".09", stopColor: r }),
              c.jsx("stop", { offset: ".48", stopColor: o }),
              c.jsx("stop", { offset: ".58", stopColor: f }),
              c.jsx("stop", { offset: ".92", stopColor: o }),
              c.jsx("stop", { offset: "1", stopColor: r }),
            ],
          }),
          c.jsxs("radialGradient", {
            id: i + "shadow",
            children: [
              c.jsx("stop", { stopColor: f, stopOpacity: ".42" }),
              c.jsx("stop", { offset: "1", stopColor: o, stopOpacity: "0" }),
            ],
          }),
          c.jsx("path", {
            id: i + "diamond",
            d: "M34 53 Q25 48 34 43 L81 19 Q90 15 99 19 L146 43 Q155 48 146 53 L99 77 Q90 81 81 77Z",
          }),
        ],
      }),
      c.jsx("ellipse", {
        cx: "90",
        cy: "120",
        rx: "87",
        ry: "29",
        fill: h("shadow"),
      }),
      Array.from({ length: a + 1 }, (m, p) => a - p).map((m) =>
        c.jsx(
          "g",
          {
            transform: `translate(0 ${m * (50 / a)})`,
            children: c.jsxs("g", {
              className: "part " + (m ? "" : "floating"),
              children: [
                c.jsx("path", {
                  d: "M29.5 48v14q0 3 5 6l46 24q9.5 4 19 0l46-24q5-3 5-6V48",
                  fill: h("edge"),
                  stroke: o,
                  strokeWidth: ".8",
                }),
                c.jsx("use", {
                  href: "#" + i + "diamond",
                  fill: h("face"),
                  stroke: "white",
                  strokeWidth: "1.7",
                }),
                c.jsx("use", {
                  href: "#" + i + "diamond",
                  transform: "translate(10.8 5.76) scale(.88)",
                  fill: m ? f : o,
                  fillOpacity: m ? 0.42 : 0.54,
                  stroke: "white",
                  strokeOpacity: ".72",
                }),
                a >= 2 &&
                  c.jsx("path", {
                    d: "M100 85l40-20",
                    stroke: "#f8ffff",
                    strokeWidth: "4",
                    strokeDasharray: "4 4",
                    className: "signalDash",
                  }),
                !m &&
                  a >= 3 &&
                  c.jsx("path", {
                    d: "M54 49L90 12L126 49L90 68Z",
                    stroke: "white",
                    fill: "#79a2ea",
                  }),
              ],
            }),
          },
          m,
        ),
      ),
      c.jsx(Chassis, { kind: "storage", level: a }),
    ],
  });
}
function Sprout({ mood: a, level: i = 1 }) {
  if (useApp().save.sound.appearance === "geometry")
    return c.jsx(Glyph, {
      kind: "companion",
      level: i,
      mood: a,
      extra: "sprout " + a,
    });
  return c.jsx(ClassicSprout, { level: i, mood: a });
}
function ClassicSprout({ mood: a, level: i = 1 }) {
  const unique = k.useId();
  return c.jsxs("svg", {
    className: "sprout " + a,
    viewBox: "0 0 210 142",
    "aria-hidden": "true",
    children: [
      c.jsxs("defs", {
        children: [
          c.jsxs("radialGradient", {
            id: unique + "body",
            cx: ".43",
            cy: ".23",
            r: ".8",
            children: [
              c.jsx("stop", { stopColor: "#fff" }),
              c.jsx("stop", { offset: ".64", stopColor: "#fcfeff" }),
              c.jsx("stop", { offset: ".89", stopColor: "#e1e8f1" }),
              c.jsx("stop", { offset: "1", stopColor: "#c5d0df" }),
            ],
          }),
          c.jsxs("linearGradient", {
            id: unique + "leaf",
            x2: ".8",
            y2: "1",
            children: [
              c.jsx("stop", { stopColor: "#c0f9b3" }),
              c.jsx("stop", { offset: ".65", stopColor: "#60d69d" }),
              c.jsx("stop", { offset: "1", stopColor: "#29ac82" }),
            ],
          }),
          c.jsxs("radialGradient", {
            id: unique + "shade",
            children: [
              c.jsx("stop", { stopColor: "#7b9baf", stopOpacity: ".4" }),
              c.jsx("stop", {
                offset: "1",
                stopColor: "#87a4b7",
                stopOpacity: "0",
              }),
            ],
          }),
          c.jsxs("radialGradient", {
            id: unique + "blush",
            children: [
              c.jsx("stop", { stopColor: "#ffaca7" }),
              c.jsx("stop", {
                offset: "1",
                stopColor: "#ffbfbc",
                stopOpacity: "0",
              }),
            ],
          }),
        ],
      }),
      c.jsx("ellipse", {
        cx: "105",
        cy: "131",
        rx: "57",
        ry: "10",
        fill: "url(#" + unique + "shade)",
      }),
      c.jsxs("g", {
        className: "bob",
        children: [
          i >= 3 &&
            c.jsxs("g", {
              className: "part",
              children: [
                c.jsx("path", {
                  d: "M64 98Q26 92 34 57Q70 58 77 85M146 98Q184 92 176 57Q140 58 133 85",
                  fill: "url(#" + unique + "leaf)",
                  stroke: "white",
                  className: "twinkle",
                }),
                c.jsx("ellipse", {
                  cx: "105",
                  cy: "26",
                  rx: "42",
                  ry: "10",
                  fill: "none",
                  stroke: "#ecc967",
                  strokeWidth: "3",
                }),
              ],
            }),
          c.jsx("path", {
            d: "M105 40Q103 19 120 14",
            stroke: "#42b782",
            strokeWidth: "4",
            fill: "none",
          }),
          c.jsx("path", {
            d: "M106 30Q86 35 80 14Q102 10 106 30M107 26Q107 6 135 5Q134 28 107 26",
            fill: "url(#" + unique + "leaf)",
          }),
          c.jsxs("g", {
            fill: "url(#" + unique + "body)",
            stroke: "#cedce5",
            strokeWidth: ".6",
            children: [
              c.jsx("ellipse", {
                cx: "69",
                cy: "102",
                rx: "15",
                ry: "10",
                transform: "rotate(-38 69 102)",
              }),
              c.jsx("ellipse", {
                cx: "141",
                cy: "102",
                rx: "15",
                ry: "10",
                transform: "rotate(38 141 102)",
              }),
              c.jsx("path", {
                d: "M105 34C133 34 151 57 151 89C151 114 134 121 105 121S59 114 59 89C59 57 77 34 105 34Z",
              }),
            ],
          }),
          i >= 2 &&
            c.jsxs("g", {
              className: "part",
              children: [
                c.jsx("path", {
                  d: "M68 103Q105 119 142 103L139 115Q105 126 71 115Z",
                  fill: "url(#" + unique + "leaf)",
                }),
                c.jsx("path", {
                  d: "M94 112l11-8 11 8-11 11Z",
                  fill: "#ffc460",
                  stroke: "white",
                }),
                c.jsx("path", {
                  d: "M102 31Q72 43 65 25Q83 19 102 31",
                  fill: "url(#" + unique + "leaf)",
                }),
              ],
            }),
          c.jsx("ellipse", {
            cx: "80",
            cy: "88",
            rx: "11",
            ry: "6",
            fill: "url(#" + unique + "blush)",
          }),
          c.jsx("ellipse", {
            cx: "130",
            cy: "88",
            rx: "11",
            ry: "6",
            fill: "url(#" + unique + "blush)",
          }),
          c.jsxs("g", {
            stroke: "#242d3c",
            strokeWidth: "3",
            strokeLinecap: "round",
            fill: "none",
            children: [
              a === "happy"
                ? c.jsx("path", { d: "M81 80q5-10 10 0m28 0q5-10 10 0" })
                : a === "sleepy"
                  ? c.jsx("path", { d: "M81 80q5 4 10 0m28 0q5 4 10 0" })
                  : c.jsxs("g", {
                      className: "blink",
                      fill: "#242d3c",
                      children: [
                        c.jsx("rect", {
                          x: "84",
                          y: "72",
                          width: "5",
                          height: "10",
                          rx: "3",
                        }),
                        c.jsx("rect", {
                          x: "121",
                          y: "72",
                          width: "5",
                          height: "10",
                          rx: "3",
                        }),
                      ],
                    }),
              c.jsx("path", {
                d: a === "focused" ? "M102 87h6" : "M100 86q5 7 10 0",
              }),
            ],
          }),
        ],
      }),
      c.jsxs("g", {
        fill: "#f6c768",
        children: [
          c.jsx("path", {
            d: "M35 51q1 10 10 11-9 1-10 11-1-10-10-11 9-1 10-11",
          }),
          c.jsx("path", { d: "M171 79q1 7 7 8-6 1-7 8-1-7-7-8 6-1 7-8" }),
        ],
      }),
      c.jsx("circle", { cx: "157", cy: "39", r: "3", fill: "#86dbb6" }),
      c.jsx("circle", { cx: "45", cy: "95", r: "2", fill: "#9fccf9" }),
      c.jsx(Chassis, { kind: "companion", level: i }),
    ],
  });
}

const rd = [
    [2, 0],
    [1, 1],
    [2, 1],
    [1, 2],
    [2, 2],
    [2, 3],
    [0, 1],
    [0, 2],
    [0, 3],
    [0, 4],
    [1, 3],
    [3, 1],
    [3, 2],
    [4, 3],
    [4, 4],
    [3, 3],
    [4, 1],
    [3, 4],
    [4, 2],
    [2, 4],
  ],
  B3 = ["能源", "運算", "儲存", "工具", "自動化"];
function Tree({ g: a }) {
  const [i, r] = k.useState(
      Math.max(
        0,
        techs.findIndex((m, p) => available(a, p)),
      ),
    ),
    o = techs[i],
    f = a.tech.includes(i),
    h = o.deps.filter((m) => !a.tech.includes(m));
  return c.jsxs(c.Fragment, {
    children: [
      c.jsxs("p", {
        className: "line",
        children: [
          c.jsx(Kd, { size: 15 }),
          fmt(a.data),
          " 資料",
          c.jsx("span", { className: "spacer" }),
          a.tech.length,
          " / ",
          techs.length,
          " 已完成",
        ],
      }),
      c.jsx("div", {
        className: "pan",
        children: c.jsxs("div", {
          className: "map",
          children: [
            c.jsx("svg", {
              viewBox: "0 0 700 360",
              children: techs.map((m, p) =>
                m.deps.map((g) => {
                  const [v, x] = rd[g],
                    [b, z] = rd[p];
                  return c.jsx(
                    "path",
                    {
                      stroke: a.tech.includes(g) ? "#4ab693" : "#c8cfda",
                      strokeWidth: "2",
                      fill: "none",
                      d: `M${v * 140 + 70} ${x * 72 + 36} V${z * 72} H${b * 140 + 70} V${z * 72 + 36}`,
                    },
                    p + "-" + g,
                  );
                }),
              ),
            }),
            B3.map((m, p) => c.jsx("small", { style: { left: p * 140 }, children: m }, m)),
            techs.map((m, p) => {
              const [g, v] = rd[p],
                x = a.tech.includes(p)
                  ? Da
                  : available(a, p)
                    ? p === 0
                      ? nu
                      : [nu, bs, Pp, LS, xo][g]
                    : ng;
              return c.jsxs(
                "button",
                {
                  style: { left: g * 140 + 8, top: v * 72 + 11 },
                  onClick: () => r(p),
                  "aria-pressed": p === i,
                  className: a.tech.includes(p)
                    ? "learned"
                    : available(a, p)
                      ? "studyable"
                      : "locked",
                  children: [
                    c.jsx(x, { size: 14 }),
                    c.jsxs("span", {
                      children: [
                        m.name,
                        c.jsx("em", { children: a.tech.includes(p) ? "已研究" : m.cost + " 資料" }),
                      ],
                    }),
                  ],
                },
                p,
              );
            }),
          ],
        }),
      }),
      c.jsxs("div", {
        className: "row decision",
        children: [
          c.jsxs("div", {
            className: "spacer",
            children: [
              c.jsx("b", { children: o.name }),
              c.jsx("small", { children: o.detail }),
              h.length > 0 &&
                c.jsxs("small", { children: ["需要 ", h.map((m) => techs[m].name).join("、")] }),
            ],
          }),
          c.jsx("button", {
            className: "dark",
            disabled: f || !!h.length || a.data < o.cost,
            onClick: () => dispatch({ type: "research", id: i }),
            children: f ? "已完成" : "研究 · " + o.cost,
          }),
        ],
      }),
    ],
  });
}
const goals = (a) => [
  ["升級能源核心", a.core, 3],
  ["完成首次研究", a.tech.length, 1],
  ["與小芽互動", a.bond, 5],
  ["擴充儲存空間", a.storage, 3],
  ["升級處理器", a.processor, 3],
  ["研發結晶合成", +a.tech.includes(11), 1],
  ["用合成器製作結晶", a.crafted, 3],
  ["種下第一朵花", a.blooms, 1],
  ["完成專注", a.timer.done, 1],
  ["收集訊號", a.received, 5],
  ["掌握科技樹", a.tech.length, techs.length],
  ["收集全部形態", devices.reduce((i, r) => i + tier(a, r), 0), 15],
  ["培育完整花園", a.blooms, 6],
];
function G3({ g: a, open: i }) {
  const r = goals(a),
    [o, f, h] = r.find(([, m, p]) => m < p) ?? [
      "下一季花園",
      a.blooms,
      6 * (1 + Math.floor(a.blooms / 6)),
    ];
  return c.jsxs("button", {
    className: "goal",
    onClick: i,
    children: [
      c.jsx("span", { className: "rosette", children: c.jsx(lg, { size: 22 }) }),
      c.jsxs("div", {
        children: [c.jsx("small", { children: "成長目標" }), c.jsx("b", { children: o })],
      }),
      c.jsx("div", {
        className: "goalTrack",
        children: c.jsx("i", { style: { width: (100 * f) / h + "%" } }),
      }),
      c.jsxs("span", { children: [f, " / ", h] }),
      c.jsx("span", { className: "spacer" }),
      c.jsx("span", { className: "book", children: "圖鑑與成就" }),
      c.jsx(Vd, { size: 16 }),
    ],
  });
}
const od = ["雛菊", "風鈴草", "雪絨花", "紫苑", "朝顏", "向日葵"];
function gg({ index: a }) {
  return c.jsxs("svg", {
    width: "34",
    height: "34",
    viewBox: "-20 -20 40 40",
    "aria-hidden": "true",
    children: [
      Array.from({ length: 5 + a }, (i, r) =>
        c.jsx(
          "ellipse",
          {
            cx: "0",
            cy: "-10",
            rx: 7 - a * 0.6,
            ry: 9,
            transform: "rotate(" + (r * 360) / (a + 5) + ")",
            fill: ["#ffada4", "#78bcfc", "#74d9bc", "#b19bf7", "#ed89ba", "#ffca5e"][a],
            stroke: "white",
            strokeWidth: ".6",
          },
          r,
        ),
      ),
      c.jsx("circle", { r: "5", fill: "#ffe59b", stroke: "white" }),
    ],
  });
}
const Qy = [
    "發電 +25%",
    "運算上限 +25%",
    "手動充能翻倍",
    "合成多 1 顆",
    "互動成長翻倍",
    "增幅耗能減半",
  ],
  X3 = [
    ["水滴", "光環", "晶核"],
    ["雙層", "矩陣", "晶格"],
    ["雲匣", "陣列", "晶塔"],
    ["探針", "環流", "星軌"],
    ["嫩芽", "新葉", "飛羽"],
  ];
function Journal({ g: a }) {
  const i = goals(a);
  return c.jsxs(c.Fragment, {
    children: [
      c.jsxs("p", {
        className: "line",
        children: [
          c.jsx(hS, { size: 16 }),
          "小芽的花園 · 第 ",
          1 + Math.floor(a.blooms / 6),
          " 季",
          c.jsx("span", { className: "spacer" }),
          c.jsx(vo, { size: 15 }),
          a.crystals,
          " 結晶",
        ],
      }),
      c.jsx("div", {
        className: "garden",
        children: od.map((r, o) =>
          c.jsxs(
            "button",
            {
              title: Qy[o],
              onClick: () => dispatch({ type: "wear", index: o }),
              disabled: a.blooms <= o,
              className: a.blooms <= o ? "mutedFlower" : a.flower === o ? "learned" : "",
              children: [c.jsx(gg, { index: o }), c.jsx("small", { children: r })],
            },
            o,
          ),
        ),
      }),
      c.jsx("small", {
        children:
          a.flower >= 0
            ? "佩戴 " + od[a.flower] + " · " + Qy[a.flower] + "。點選已開花朵可更換。"
            : "開花後可佩戴一朵花，獲得專屬能力。",
      }),
      c.jsxs("button", {
        className: "wide dark",
        disabled: a.crystals < seedCost(a),
        onClick: () => dispatch({ type: "plant" }),
        children: ["培育", od[a.blooms % 6], " · ", seedCost(a), " 結晶"],
      }),
      c.jsx("small", { children: "用合成器製作結晶。每次開花，小芽成長 +3。每季培育費增加 2。" }),
      c.jsx("h3", { children: "設備圖鑑" }),
      devices.map((r, o) =>
        c.jsxs(
          "div",
          {
            className: "row catalog",
            children: [
              c.jsx(Wd, { id: r }),
              c.jsxs("b", { className: "spacer", children: [ni[r], " · ", progress(a, r)] }),
              marks.map((f, h) =>
                c.jsxs(
                  "span",
                  {
                    className: h < tier(a, r) ? "learned" : "locked",
                    children: [
                      X3[o][h],
                      c.jsx("small", {
                        children:
                          h < tier(a, r)
                            ? "MK." + f
                            : (o === 3 ? "科技 " : o === 4 ? "成長 " : "Lv.") + steps[r][h],
                      }),
                    ],
                  },
                  h,
                ),
              ),
            ],
          },
          r,
        ),
      ),
      c.jsxs("h3", {
        children: ["成就 · ", i.filter(([, r, o]) => r >= o).length, " / ", i.length],
      }),
      i.map(([r, o, f]) =>
        c.jsxs(
          "div",
          {
            className: "row",
            children: [
              o >= f ? c.jsx(Da, { size: 16, color: "teal" }) : c.jsx(lg, { size: 16 }),
              c.jsx("b", { className: "spacer", children: r }),
              o >= f ? "已達成" : o + " / " + f,
            ],
          },
          r,
        ),
      ),
    ],
  });
}

const goals = (a) => [
  ["升級能源核心", a.core, 3],
  ["完成首次研究", a.tech.length, 1],
  ["小芽成長", a.bond, 5],
  ["擴充儲存空間", a.storage, 3],
  ["升級處理器", a.processor, 3],
  ["研發結晶合成", +a.tech.includes(11), 1],
  ["用合成器製作結晶", a.crafted, 3],
  ["種下第一朵花", a.blooms, 1],
  ["完成專注", a.timer.done, 1],
  ["收集訊號", a.received, 5],
  ["掌握科技樹", a.tech.length, techs.length],
  ["收集全部形態", devices.reduce((i, r) => i + ownedTier(a, r), 0), 30],
  ["培育完整花園", a.blooms, 6],
  ["捕獲星潮", a.rareCount, 1],
  ["靜心一百小時", a.focusMinutes, 6000],
  ["百級工坊", Math.min(a.core, a.storage, a.processor), 100],
  ["重構新生", a.cycles, 1],
  ["無限探索", a.infinite, 10],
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
      c.jsx("span", {
        className: "rosette",
        children: c.jsx(lg, { size: 22 }),
      }),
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
    "有效互動成長 +0.1",
    "增幅耗能減半",
  ],
  X3 = [
    ["水滴", "光環", "晶核", "雙弧", "星鑽", "天翼"],
    ["雙層", "矩陣", "晶格", "導軌", "八極", "飛梭"],
    ["雲匣", "陣列", "晶塔", "側架", "六面體", "浮港"],
    ["探針", "環流", "星軌", "量子", "奇點", "超越"],
    ["嫩芽", "新葉", "飛羽", "蝶翼", "星冠", "熾羽"],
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
      c.jsx("small", {
        children: "用合成器製作結晶。每日首次開花成長 +1，每季培育費增加 2。",
      }),
      c.jsx("p", { children: growthReport(a) }),
      c.jsx("small", {
        children:
          "撫摸與聊天隨時都能逗小芽開心。互動每 30 分鐘獎勵一次，今日首次 +1，其後 +0.5，每日最多 3。陪伴每半小時 +1，最多 4。完成至少 15 分鐘專注 +1，最多 2。每十項研究 +1，每日一次。",
      }),
      c.jsx("h3", { children: "設備圖鑑" }),
      c.jsx("small", {
        children: "外觀不改變設備能力。幾何與經典模式可再點一次取消固定。",
      }),
      c.jsx(AppearanceSwitch, {}),
      useApp().save.sound.living
        ? c.jsx(Wardrobe, { g: a })
        : devices.map((r, o) =>
            c.jsxs(
              "div",
              {
                className: "row catalog",
                children: [
                  c.jsx(Wd, { id: r }),
                  c.jsxs("b", {
                    className: "spacer",
                    children: [ni[r], " · ", progress(a, r)],
                  }),
                  marks.map((f, h) =>
                    c.jsxs(
                      "button",
                      {
                        title: editions[h],
                        disabled: h >= ownedTier(a, r),
                        "aria-pressed": look(a, r) === h + 1,
                        onClick: () =>
                          patchGame({
                            skins: {
                              ...a.skins,
                              [r]: a.skins[r] === h + 1 ? 0 : h + 1,
                            },
                          }),
                        className: h < ownedTier(a, r) ? "learned" : "locked",
                        children: [
                          c.jsx(CatalogIcon, {
                            kind: r,
                            level: h + 1,
                            label: X3[o][h],
                          }),
                          c.jsx("small", {
                            children:
                              h < ownedTier(a, r)
                                ? (a.skins[r] === h + 1 ? "● " : "") + "MK." + f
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

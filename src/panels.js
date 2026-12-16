const Tp = {
  ...ds,
  desktop: "桌面佈局",
  desktopSettings: "桌面設定",
  skins: "外觀收藏",
  reconstruction: "系統重構",
  control: "生產調度",
  tree: "科技樹",
  journal: "圖鑑與成就",
  links: "元件連接",
  library: "元件庫",
  timer: "番茄鐘",
  settings: "偏好設定",
  lab: "開發者模式",
};
function Panels({ panel: a, close: i, open: r }) {
  const o = k.useRef(null),
    { save: f, lab: h } = useApp(),
    { game: m, boards: p } = h ? f.lab : f.main,
    g = p[f.mode];
  return (
    k.useEffect(() => {
      const v = o.current;
      return (
        v.showModal(),
        () => {
          v.close();
          if (a === "desktop" && editing) editDesktop(false);
          if (a === "desktopSettings" && _e.intro) Ca({ intro: null });
        }
      );
    }, []),
    c.jsx("dialog", {
      className: "modal-" + (a === "desktopSettings" ? "desktop" : a),
      "aria-label": Tp[a],
      ref: o,
      onCancel: i,
      onClick: (v) => {
        v.target === o.current && i();
      },
      children: c.jsxs("div", {
        className: "panel",
        children: [
          c.jsxs("header", {
            children: [
              c.jsx("h2", { children: Tp[a] }),
              c.jsx("button", {
                title: "關閉面板",
                onClick: i,
                children: c.jsx(Jd, { size: 20 }),
              }),
            ],
          }),
          isHost &&
            a.startsWith("desktop") &&
            c.jsx(DesktopPanel, { g: m, prefs: a === "desktopSettings", open: r }),
          a in ds && c.jsx(Utilities, { panel: a, open: r, close: i }),
          a === "library" &&
            c.jsxs(c.Fragment, {
              children: [
                c.jsxs("p", {
                  children: [
                    "調整",
                    f.mode === "full" ? "工作台" : "桌面",
                    "上的元件。隱藏後仍會持續生產。",
                  ],
                }),
                (f.sound.living ? allIds : widgetIds)
                  .filter((id) => id !== "mirror" || unlocked(id, m))
                  .map((v) =>
                    c.jsxs(
                      "div",
                      {
                        className: "row",
                        children: [
                          c.jsx(Wd, { id: v }),
                          c.jsx("b", { children: ni[v] }),
                          c.jsx("span", { className: "spacer" }),
                          unlocked(v, m)
                            ? c.jsx("button", {
                                className: "soft",
                                onClick: () => toggle(v),
                                children:
                                  g.visible.includes(v) || g.extras?.includes(v)
                                    ? c.jsxs(c.Fragment, {
                                        children: [c.jsx(ag, {}), "移除"],
                                      })
                                    : c.jsxs(c.Fragment, {
                                        children: [c.jsx(fs, {}), "加入"],
                                      }),
                              })
                            : c.jsxs("small", {
                                children: [c.jsx(ng, { size: 13 }), " ", techs[Xd[v]].name],
                              }),
                        ],
                      },
                      v,
                    ),
                  ),
                c.jsx("button", {
                  className: "soft wide",
                  onClick: () => {
                    (boardChange({ ...defaults()[f.mode], extras: [] }), i());
                  },
                  children: "還原預設佈局",
                }),
              ],
            }),
          a === "skins" && c.jsx(Wardrobe, { g: m, open: r, close: i }),
          a === "reconstruction" && c.jsx(Control, { g: m, rebuildOnly: true }),
          a === "control" && c.jsx(Control, { g: m }),
          a === "tree" && c.jsx(Tree, { g: m }),
          a === "journal" && c.jsx(Journal, { g: m }),
          a === "links" && c.jsx(Flow, { g: m }),
          a === "timer" &&
            c.jsxs(c.Fragment, {
              children: [
                c.jsxs("p", {
                  children: [
                    "累計完成 ",
                    m.timer.done,
                    " 回專注 · V0.3 累計 ",
                    m.focusMinutes,
                    " 分鐘。選擇時長會重設本次進度。",
                  ],
                }),
                [1, 15, 25, 45].map((v) =>
                  c.jsxs(
                    "button",
                    {
                      className: "row",
                      onClick: () => {
                        (dispatch({ type: "minutes", value: v }), i());
                      },
                      children: [
                        v,
                        " 分鐘 ",
                        c.jsx("span", { className: "spacer" }),
                        m.timer.minutes === v && c.jsx(Da, { size: 17 }),
                      ],
                    },
                    v,
                  ),
                ),
              ],
            }),
          a === "settings" &&
            c.jsxs(c.Fragment, {
              children: [
                c.jsx(DisplaySettings, { prefs: f.sound }),
                c.jsx("p", { children: "音效與動態" }),
                ["master", "effects"].map((v, x) =>
                  c.jsxs(
                    "label",
                    {
                      className: "row",
                      children: [
                        x ? "音效" : "主音量",
                        c.jsx("input", {
                          "aria-label": v,
                          type: "range",
                          value: f.sound[v],
                          onChange: (b) => preference({ [v]: +b.target.value }),
                          onPointerUp: () => feedback("gain"),
                        }),
                        f.sound[v],
                        "%",
                      ],
                    },
                    v,
                  ),
                ),
                ["mute", "quiet", "events"].map((v, x) => {
                  const b = ["靜音", "勿擾（靜音與隱藏一般提示）", "隨機訊號"][x];
                  return c.jsxs(
                    "div",
                    {
                      className: "row",
                      children: [
                        c.jsx("b", { className: "spacer", children: b }),
                        c.jsx(Op, {
                          name: b,
                          on: f.sound[v],
                          click: () => preference({ [v]: !f.sound[v] }),
                        }),
                      ],
                    },
                    v,
                  );
                }),
                !isHost && c.jsx("p", { children: "效能模式" }),
                isHost
                  ? null
                  : ["normal", "eco", "gaming"].map((v, x) =>
                      c.jsxs(
                        "button",
                        {
                          className: "row",
                          onClick: () => settings({ power: v }),
                          children: [
                            c.jsxs("div", {
                              className: "spacer",
                              children: [
                                c.jsx("b", {
                                  children: ["標準", "低耗能", "遊戲模式"][x],
                                }),
                                c.jsx("small", {
                                  children: [
                                    "每秒更新，開啟動態效果",
                                    "每 3 秒更新，減少取樣並暫停動畫",
                                    "每 5 秒更新，停用監控、動畫和置頂",
                                  ][x],
                                }),
                              ],
                            }),
                            f.power === v && c.jsx(Da, { size: 18 }),
                          ],
                        },
                        v,
                      ),
                    ),
                isHost
                  ? c.jsx("button", {
                      className: "row",
                      onClick: () => r("desktopSettings"),
                      children: "桌面設定",
                    })
                  : c.jsxs("div", {
                      className: "row",
                      children: [
                        c.jsx("b", {
                          className: "spacer",
                          children: "桌面模式置頂",
                        }),
                        c.jsx(Op, {
                          name: "桌面模式置頂",
                          on: f.pin,
                          disabled: f.power === "gaming",
                          click: () => settings({ pin: !f.pin }),
                        }),
                      ],
                    }),
                c.jsxs("div", {
                  className: "row",
                  children: [
                    c.jsxs("div", {
                      className: "spacer",
                      children: [
                        c.jsx("b", { children: "本機存檔" }),
                        c.jsxs("small", {
                          children: [native ? "SQLite" : "瀏覽器儲存空間", " · 每 15 秒自動保存"],
                        }),
                      ],
                    }),
                    c.jsx("button", {
                      className: "soft",
                      onClick: async () => {
                        (await saveNow()) && (i(), toast("已儲存"));
                      },
                      children: "立即儲存",
                    }),
                  ],
                }),
                c.jsxs("button", {
                  className: "row",
                  onClick: () => r("lab"),
                  children: [
                    c.jsx(aS, { size: 18 }),
                    c.jsx("b", { className: "spacer", children: "開發者模式" }),
                    c.jsx(Cd, { size: 18 }),
                  ],
                }),
                c.jsxs("p", {
                  children: [
                    "IDLE.OS v0.4.3 · ",
                    native ? "Windows" : "網頁版不支援系統取樣與視窗置頂",
                  ],
                }),
              ],
            }),
          a === "lab" &&
            c.jsxs(c.Fragment, {
              children: [
                c.jsx("p", {
                  children:
                    "測試存檔獨立保存。階段預設會重設測試進度與佈局。偏好設定共用，重開後回到正式存檔。",
                }),
                c.jsx("button", {
                  className: "dark wide",
                  onClick: () => {
                    (developer("switch"), h && i());
                  },
                  children: h ? "返回正式存檔" : "進入測試存檔",
                }),
                h &&
                  c.jsxs(c.Fragment, {
                    children: [
                      c.jsx("button", {
                        className: "wide soft",
                        onClick: () => {
                          (developer("show"), i());
                        },
                        children: "展示全部 19 個元件 · 重設測試進度",
                      }),
                      c.jsx(Simulation, {}),
                      ["core", "processor", "storage"].map((v) =>
                        c.jsxs(
                          "label",
                          {
                            className: "row",
                            children: [
                              ni[v],
                              c.jsx("input", {
                                type: "range",
                                min: 1,
                                max: maxLevel,
                                "aria-label": ni[v] + "等級",
                                value: m[v],
                                onChange: (x) => preview(v, 0, +x.target.value),
                              }),
                              "Lv.",
                              m[v],
                            ],
                          },
                          v,
                        ),
                      ),
                      devices.map((v) =>
                        c.jsxs(
                          "div",
                          {
                            className: "row",
                            children: [
                              c.jsx("b", {
                                className: "spacer",
                                children: ni[v],
                              }),
                              marks.map((x, b) =>
                                c.jsxs(
                                  "button",
                                  {
                                    className: "soft",
                                    onClick: () => {
                                      (preview(v, b), i());
                                    },
                                    children: ["MK.", x],
                                  },
                                  x,
                                ),
                              ),
                            ],
                          },
                          v,
                        ),
                      ),
                      c.jsx("div", {
                        className: "tools",
                        children: ["gain", "upgrade", "research", "friend"].map((v, x) =>
                          c.jsxs(
                            "button",
                            {
                              className: "soft",
                              onClick: () => feedback(v),
                              children: [["獲得", "升級", "研究", "小芽"][x], "音"],
                            },
                            v,
                          ),
                        ),
                      }),
                      stages.map((v, x) =>
                        c.jsxs(
                          "button",
                          {
                            className: "row",
                            onClick: () => developer(x + 1),
                            children: [
                              "0",
                              x + 1,
                              " · ",
                              v,
                              c.jsx("span", { className: "spacer" }),
                              c.jsx(Cd, { size: 16 }),
                            ],
                          },
                          v,
                        ),
                      ),
                      c.jsx("div", {
                        className: "tools",
                        children: ["fill", "unlock", "skip", "event"].map((v, x) =>
                          c.jsx(
                            "button",
                            {
                              className: "soft",
                              onClick: () => developer(v),
                              children: ["填滿資源", "全研究", "快轉 1h", "訊號"][x],
                            },
                            v,
                          ),
                        ),
                      }),
                      c.jsxs("p", {
                        children: [
                          "能源 ",
                          fmt(m.energy),
                          " · 資料 ",
                          fmt(m.data),
                          " · 研究 ",
                          m.tech.length,
                          "/",
                          techs.length,
                        ],
                      }),
                    ],
                  }),
              ],
            }),
        ],
      }),
    })
  );
}
function Op({ on: a, click: i, name: r, disabled: o = !1 }) {
  return c.jsx("button", {
    className: "switch",
    "aria-label": r,
    role: "switch",
    "aria-checked": a,
    disabled: o,
    onClick: i,
    children: c.jsx("span", {}),
  });
}

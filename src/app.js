function App() {
  const { save: a, error: i, lab: r, notice: o } = useApp(),
    f = r ? a.lab.game : a.main.game,
    h = stage(f),
    m = _e.metrics ?? sd,
    [p, g] = k.useState(null),
    [v, x] = k.useState(!1),
    b = a.mode === "desk",
    z = () => {
      (settings({ mode: b ? "full" : "desk" }), x(!1));
    };
  const request = _e.request;
  k.useEffect(() => {
    if (request) {
      g(request.panel);
      Ca({ request: null });
    }
  }, [request]);
  return c.jsxs("div", {
    style: {
      zoom: a.sound.scale / 100,
      "--zoom": a.sound.scale / 100,
      "--tone": a.sound.hue,
    },
    "data-appearance": a.sound.living ? "living" : a.sound.appearance,
    "data-motion": a.sound.lightMotion ? "light" : "full",
    "data-density": a.sound.density,
    className:
      a.mode + (a.sound.reduced ? " reduced " : " ") + a.power + " app" + (we ? " native" : ""),
    children: [
      c.jsxs("nav", {
        "data-tauri-drag-region": !0,
        children: [
          b ? c.jsx(xS, { "data-tauri-drag-region": !0, size: 18 }) : null,
          c.jsxs("div", {
            className: "logo",
            "data-tauri-drag-region": !0,
            children: [
              c.jsx("img", {
                draggable: !1,
                src: "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA2NCA2NCIgd2lkdGg9IjI1NiIgaGVpZ2h0PSIyNTYiPgo8cmVjdCB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHJ4PSIxOCIgZmlsbD0iIzFhMjEyOSIvPgo8ZyBmaWxsPSJ3aGl0ZSI+CjxyZWN0IHg9IjEzIiB5PSIxMyIgd2lkdGg9IjE3IiBoZWlnaHQ9IjE3IiByeD0iNiIvPjxyZWN0IHg9IjEzIiB5PSIzNCIgd2lkdGg9IjE3IiBoZWlnaHQ9IjE3IiByeD0iNiIvPgo8cmVjdCB4PSIzNCIgeT0iMzQiIHdpZHRoPSIxNyIgaGVpZ2h0PSIxNyIgcng9IjYiLz48Y2lyY2xlIGN4PSI0MyIgY3k9IjIxIiByPSI4LjUiIGZpbGw9IiM4M2U0YjgiLz4KPC9nPjwvc3ZnPgo=",
                width: 32,
                alt: "",
              }),
              "IDLE.OS",
            ],
          }),
          !b &&
            c.jsxs("div", {
              className: "navlinks",
              children: [
                c.jsxs("button", {
                  className: "active",
                  onClick: () => {
                    (x(!1), window.scrollTo({ top: 0 }));
                  },
                  title: "工作台",
                  children: [c.jsx(NS, {}), c.jsx("span", { children: "工作台" })],
                }),
                c.jsxs("button", {
                  onClick: () => g("tree"),
                  title: "科技樹",
                  children: [c.jsx(bo, {}), c.jsx("span", { children: "科技樹" })],
                }),
                c.jsxs("button", {
                  onClick: () => g("library"),
                  title: "元件庫",
                  children: [c.jsx(Qx, {}), c.jsx("span", { children: "元件庫" })],
                }),
                c.jsxs("button", {
                  title: "圖鑑",
                  onClick: () => g("journal"),
                  children: [c.jsx(Xx, {}), c.jsx("span", { children: "圖鑑" })],
                }),
              ],
            }),
          c.jsx("span", { className: "spacer", "data-tauri-drag-region": !0 }),
          r &&
            c.jsx("button", {
              className: "lab",
              onClick: () => g("lab"),
              children: "DEV",
            }),
          b &&
            c.jsxs(c.Fragment, {
              children: [
                c.jsx("button", {
                  title: "元件庫",
                  onClick: () => g("library"),
                  children: c.jsx(fs, {}),
                }),
                c.jsx("button", {
                  title: "編輯佈局",
                  onClick: () => x(!v),
                  children: v ? c.jsx(Da, {}) : c.jsx(Xy, {}),
                }),
              ],
            }),
          isHost &&
            c.jsxs("button", {
              className: "mode",
              title: "切換至桌面",
              onClick: () => changeMode("desktop"),
              children: [c.jsx(QS, {}), c.jsx("span", { children: "前往桌面" })],
            }),
          !isHost &&
            c.jsx("button", {
              className: "mode",
              onClick: z,
              title: b ? "回到工作台" : "桌面模式",
              children: b
                ? c.jsx(QS, {})
                : c.jsxs(c.Fragment, {
                    children: [c.jsx(_S, {}), c.jsx("span", { children: "精簡預覽" })],
                  }),
            }),
          !b &&
            c.jsx("button", {
              className: "audio",
              title: a.sound.mute ? "取消靜音" : "靜音",
              onClick: () => preference({ mute: !a.sound.mute }),
              children: a.sound.mute ? c.jsx(m3, {}) : c.jsx(d3, {}),
            }),
          c.jsx("button", {
            title: isHost ? "設定" : "偏好設定",
            onClick: () => g("settings"),
            children: c.jsx(n3, { size: 19 }),
          }),
          we &&
            c.jsxs("div", {
              className: "controls",
              children: [
                c.jsx("button", {
                  title: "最小化",
                  onClick: () => we.minimize(),
                  children: c.jsx(ag, {}),
                }),
                !b &&
                  c.jsx("button", {
                    title: "最大化",
                    onClick: () => we.toggleMaximize(),
                    children: c.jsx(s3, { size: 12 }),
                  }),
                c.jsx("button", {
                  title: "關閉",
                  onClick: () => we.close(),
                  children: c.jsx(Jd, {}),
                }),
              ],
            }),
        ],
      }),
      c.jsxs("main", {
        children: [
          !b &&
            c.jsxs("div", {
              className: "heading",
              children: [
                c.jsx("h1", { children: "我的工作台" }),
                c.jsxs("button", {
                  className: "stage",
                  title: stages[h - 1],
                  onClick: () => g("tree"),
                  children: [
                    c.jsx("i", {}),
                    "階段 0",
                    h,
                    c.jsxs("span", { children: [" · ", stages[h - 1]] }),
                  ],
                }),
                c.jsxs("button", {
                  className: "gems",
                  onClick: () => g("journal"),
                  children: [c.jsx(vo, { size: 15 }), f.crystals, " 結晶"],
                }),
                c.jsx("span", { className: "spacer" }),
                c.jsxs("button", {
                  className: "tool",
                  title: "生產調度",
                  onClick: () => g("control"),
                  children: [
                    c.jsx(StyledIcon, {
                      kind: "automation",
                      classic: Xy,
                      size: 17,
                    }),
                    c.jsx("span", { children: "調度" }),
                  ],
                }),
                c.jsxs("button", {
                  className: "tool",
                  title: "連接設定",
                  onClick: () => g("links"),
                  children: [
                    c.jsx(p3, { size: 17 }),
                    c.jsxs("span", {
                      children: [f.automatic ? "自動" : "手動", "連接"],
                    }),
                  ],
                }),
                c.jsxs("button", {
                  className: "tool outline " + (v ? "dark" : ""),
                  title: "編輯佈局",
                  onClick: () => x(!v),
                  children: [
                    v ? c.jsx(Da, { size: 16 }) : c.jsx(Xy, { size: 16 }),
                    c.jsx("span", { children: v ? "完成" : "編輯佈局" }),
                  ],
                }),
              ],
            }),
          v &&
            c.jsxs("div", {
              className: "hint",
              children: [
                "拖曳到另一個元件可交換，拉動右下角縮放",
                isHost &&
                  c.jsxs("button", {
                    onClick: () => g("desktop"),
                    children: [c.jsx(Xy, { size: 15 }), "桌面佈局"],
                  }),
                c.jsxs("button", {
                  onClick: () => g("library"),
                  children: [c.jsx(fs, { size: 15 }), "元件"],
                }),
              ],
            }),
          c.jsx(Board, { edit: v, open: g, sample: m }),
          !b && c.jsx(G3, { g: f, open: () => g("journal") }),
          !b &&
            c.jsxs("footer", {
              children: [
                c.jsx("small", { children: we ? "Windows" : "網頁版 · 無原生視窗" }),
                c.jsxs("span", {
                  children: [c.jsx(bs, {}), "CPU ", ho(m.cpu)],
                }),
                c.jsxs("span", {
                  children: [c.jsx(RS, {}), "RAM ", ho(m.ram)],
                }),
                a.power !== "normal" &&
                  c.jsx("span", {
                    children:
                      a.power === "eco"
                        ? c.jsxs(c.Fragment, {
                            children: [c.jsx(ES, {}), "低耗能"],
                          })
                        : c.jsxs(c.Fragment, {
                            children: [c.jsx(pS, {}), "遊戲模式"],
                          }),
                  }),
                c.jsx("span", { className: "spacer" }),
                c.jsxs("button", {
                  onClick: () => g("settings"),
                  children: [c.jsx(nS, {}), i ? "存檔失敗" : "自動存檔"],
                }),
              ],
            }),
        ],
      }),
      p && c.jsx(Panels, { panel: p, close: () => g(null), open: g }, p),
      (i || (!a.sound.quiet && o)) &&
        c.jsx("button", {
          role: "status",
          className: "toast",
          onClick: () => {
            saveNow();
          },
          children: i ? "無法存檔 · 點此重試" : o,
        }),
    ],
  });
}
const Rp = J2.createRoot(document.getElementById("root"));
const artOnly = false;
if (artOnly) launchArt(Rp);
else if (tileId) startTile(Rp);
else
  loadSave()
    .then(initApp)
    .then(() => Rp.render(c.jsx(isHost ? NativeHost : App, {})))
    .catch(() => {
      (we?.show(),
        Rp.render(
          c.jsxs("main", {
            children: [
              "無法開啟存檔，已保留原檔。請檢查儲存權限與版本。",
              c.jsx("button", {
                onClick: () => location.reload(),
                children: "重試",
              }),
              c.jsx("button", {
                onClick: () => we && W("finish"),
                children: "關閉",
              }),
            ],
          }),
        ));
    });

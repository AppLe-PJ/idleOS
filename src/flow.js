const ao = [
  ["core", "energy"],
  ["energy", "processor"],
  ["processor", "data"],
  ["energy", "capacitor"],
  ["capacitor", "energy"],
  ["capacitor", "amplifier"],
  ["data", "synth"],
  ["energy", "synth"],
];
function routeFor(a, i) {
  return ao.findIndex(([r, o]) => r === a && o === i);
}
function flow(a) {
  const i = stats(a),
    r = (i.output + i.recycling) * i.price,
    o = a.energy >= i.energyCap ? Math.max(0, i.input - r) : 0,
    f = a.tech.includes(18) && online(a, 3) && a.charge < i.reserve ? o : 0;
  return [i.input - o + f, r, i.output + i.recycling, f, 0, 0, i.recycling, 0].map((m, p) =>
    online(a, p) ? m : 0,
  );
}
const Fi = {
    core: [18, 28, nu, "核心"],
    energy: [191, 28, qx, "能源庫"],
    processor: [364, 28, bs, "處理器"],
    data: [537, 28, Kd, "資料庫"],
    capacitor: [191, 208, Zd, "電容"],
    amplifier: [18, 208, $p, "增幅器"],
    synth: [537, 208, vo, "合成器"],
  },
  _d = [
    [144, 66, 191, 66],
    [317, 66, 364, 66],
    [490, 66, 537, 66],
    [230, 104, 230, 208],
    [278, 208, 278, 104],
    [191, 246, 144, 246],
    [600, 104, 600, 208],
    [317, 89, 537, 246],
  ];
function Flow({ g: a }) {
  const [i, r] = k.useState(""),
    [o, f] = k.useState(""),
    h = stats(a),
    m = flow(a),
    p = (z) => (z === 5 && !a.tech.includes(8)) || (z >= 6 && !a.tech.includes(11)),
    g = (z) => +z.toFixed(2) + "/s",
    v = {
      core: g(h.input),
      energy: fmt(a.energy) + " / " + fmt(h.energyCap),
      processor: a.paused ? "已暫停" : h.recycling ? "回收 " + g(h.recycling) : g(h.output),
      data: fmt(a.data) + " / " + fmt(h.dataCap),
      capacitor: fmt(a.charge) + " / " + h.reserve,
      amplifier: p(5) ? "待研究" : a.ampUntil > a.at ? "運轉中" : "待機",
      synth: p(6) ? "待研究" : fmt(a.crystals) + " 結晶",
    };
  function x(z, E) {
    const A = ao[z][E ? 0 : 1],
      [_, j] = _d[z].slice(E ? 0 : 2),
      L = Fi[A][3] + (E ? "輸出至" + Fi[ao[z][1]][3] : "輸入自" + Fi[ao[z][0]][3]);
    return c.jsx(
      "button",
      {
        title: L,
        "aria-label": L,
        disabled: a.automatic || p(z),
        className: "port " + (E ? "out" : "in") + (i === A && E ? " chosen" : ""),
        style: { left: _ - 8, top: j - 8 },
        onClick: () => {
          if (E) {
            (r(A), f("已選 " + Fi[A][3] + "，請選擇輸入端"));
            return;
          }
          const B = routeFor(i, A);
          if (B < 0 || B !== z || p(B)) {
            f("端口不相容，請選擇對應的輸入端");
            return;
          }
          (dispatch({ type: "link", id: B }),
            r(""),
            f(routes[B] + (online(a, B) ? " 已中斷" : " 已連接")));
        },
      },
      L,
    );
  }
  const b = [
    !h.input && "供電中斷",
    h.output < h.rate && a.data < h.dataCap && "能源不足",
    a.energy >= h.energyCap && "能源已滿",
    a.data >= h.dataCap && "資料已滿",
    a.paused && "運算暫停",
    !a.mix && "處理器負載為零",
    (!online(a, 1) || !online(a, 2)) && "資料鏈斷線",
  ].filter(Boolean);
  return c.jsxs(c.Fragment, {
    children: [
      c.jsxs("div", {
        className: "row",
        children: [
          c.jsx("b", { className: "spacer", children: "自動連接" }),
          c.jsx("button", {
            role: "switch",
            className: "switch",
            "aria-label": "自動連接",
            "aria-checked": a.automatic,
            onClick: () => {
              (r(""), f(""), dispatch({ type: "auto" }));
            },
            children: c.jsx("span", {}),
          }),
        ],
      }),
      c.jsx("small", {
        role: "status",
        children: a.automatic
          ? "自動接通可用端口。關閉後可編輯並記住手動配置。"
          : o || "點實心輸出端，再點空心輸入端以連接或中斷；也可切換下方線路。",
      }),
      c.jsx("div", {
        className: "pan flow",
        children: c.jsxs("div", {
          className: "canvas",
          children: [
            c.jsx("svg", {
              width: "684",
              height: "306",
              className: "wires",
              children: _d.map(([z, E, A, _], j) => {
                const L = j === 7 ? "M317 89 H338 V158 H493 V246 H537" : `M${z} ${E} L${A} ${_}`,
                  B =
                    !online(a, j) || p(j) ? "#d1d7e0" : j === 2 || j === 6 ? "#589cec" : "#30b593";
                return c.jsxs(
                  "g",
                  {
                    stroke: B,
                    fill: "none",
                    children: [
                      c.jsx("path", {
                        strokeWidth: 3,
                        d: L,
                        strokeDasharray: !online(a, j) || p(j) ? "4 6" : void 0,
                      }),
                      m[j] > 0 &&
                        c.jsx("path", {
                          className: "signalDash",
                          strokeWidth: "4",
                          stroke: "#fff",
                          d: L,
                          strokeDasharray: "5 50",
                        }),
                      c.jsx("path", {
                        d: "M-4 -4L0 0L-4 4",
                        strokeWidth: 2,
                        transform: `translate(${j === 7 ? 515 : (z + A) / 2} ${j === 7 ? _ : (E + _) / 2}) rotate(${j === 7 ? 0 : (Math.atan2(_ - E, A - z) * 180) / Math.PI})`,
                      }),
                    ],
                  },
                  j,
                );
              }),
            }),
            Object.keys(Fi).map((z) => {
              const [E, A, _, j] = Fi[z];
              return c.jsxs(
                "div",
                {
                  className: "flowNode",
                  style: { left: E, top: A },
                  children: [
                    c.jsxs("b", {
                      className: "line",
                      children: [c.jsx(StyledIcon, { kind: z, classic: _ }), j],
                    }),
                    c.jsx("small", { children: v[z] }),
                  ],
                },
                z,
              );
            }),
            _d.map((z, E) => [x(E, !0), x(E, !1)]),
          ],
        }),
      }),
      b.length > 0 &&
        c.jsxs("p", {
          className: "line warn",
          children: [c.jsx(Px, { size: 15 }), b.join(" · ")],
        }),
      c.jsx("div", {
        className: "routeList",
        children: routes.map((z, E) =>
          c.jsxs(
            "button",
            {
              role: "switch",
              "aria-label": z,
              "aria-checked": online(a, E) && !p(E),
              disabled: a.automatic || p(E),
              onClick: () => {
                (dispatch({ type: "link", id: E }), f(""), r(""));
              },
              children: [
                c.jsx("i", {}),
                z,
                c.jsx(Vd, { size: 12 }),
                c.jsx("small", {
                  children: p(E)
                    ? "待研究"
                    : online(a, E)
                      ? E < 3 || m[E]
                        ? g(m[E])
                        : [
                            "",
                            "",
                            "",
                            "存入 ≤" + (100 + modifiers(a.tech).mass),
                            "取出 ≤" + (100 + modifiers(a.tech).mass),
                            ampCost(a) + " / 次",
                            "30 / 次",
                            60 - modifiers(a.tech).craft + " / 次",
                          ][E]
                      : "已斷線",
                }),
              ],
            },
            z,
          ),
        ),
      }),
    ],
  });
}

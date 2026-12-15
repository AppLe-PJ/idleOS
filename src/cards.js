const ni = {
    time: "時鐘",
    auto: "自動化",
    rebuild: "系統重構",
    ...units,
    ..._3,
    ...ds,
    companion: "小芽",
    research: "科技研究",
    clock: "番茄鐘",
    monitor: "系統監控",
    pulse: "脈衝",
  },
  O3 = {
    ...z3,
    ...cg,
    core: nu,
    processor: bs,
    companion: i3,
    storage: Pp,
    research: bo,
    clock: Fp,
    monitor: Mx,
    pulse: xo,
  },
  R3 = [Zd, bs, tg, BS, US, xo];
function Wd({ id: a }) {
  const i = O3[a];
  if (!i)
    return c.jsx(Glyph, {
      kind: a === "time" ? "clock" : a === "auto" ? "automation" : "rebuild",
      mini: true,
    });
  return c.jsx("span", {
    className: "badge " + a,
    children: c.jsx(StyledIcon, { kind: a, classic: i, size: 19 }),
  });
}
function Card({ id: a, g: i, edit: r, open: o, sample: f }) {
  const [h, m] = k.useState(!1),
    p = a === "core" || a === "processor" || a === "storage" ? i[a] : 0;
  return c.jsxs("article", {
    className: "card " + a,
    "data-testid": a,
    children: [
      c.jsxs("header", {
        className: "handle",
        children: [
          c.jsx(Wd, { id: a }),
          c.jsx("h2", { children: ni[a] }),
          p > 0 && c.jsxs("span", { className: "lv", children: ["Lv. ", p] }, p),
          a === "companion" &&
            c.jsxs("small", {
              className: "status",
              children: [
                c.jsx("i", {}),
                {
                  idle: "陪伴中",
                  focused: "專注中",
                  sleepy: "休息中",
                  happy: "好開心",
                }[mood(i)],
              ],
            }),
          a === "research" &&
            c.jsxs("span", {
              className: "lv",
              children: [i.tech.length, " / ", techs.length],
            }),
          c.jsx("span", { className: "spacer" }),
          devices.includes(a) &&
            c.jsxs("small", {
              className: "mk",
              children: ["MK.", marks[look(i, a) - 1]],
            }),
          r
            ? c.jsxs(c.Fragment, {
                children: [
                  c.jsx(vS, { size: 18 }),
                  c.jsx("button", {
                    title: "隱藏",
                    onClick: () => toggle(a),
                    children: c.jsx(Gy, { size: 17 }),
                  }),
                ],
              })
            : c.jsxs("div", {
                className: "more",
                onBlur: (g) => {
                  g.currentTarget.contains(g.relatedTarget) || m(!1);
                },
                children: [
                  c.jsx("button", {
                    title: ni[a] + "選項",
                    onClick: () => m(!h),
                    children: c.jsx(oS, { size: 20 }),
                  }),
                  h &&
                    c.jsxs("div", {
                      className: "popover",
                      children: [
                        c.jsxs("button", {
                          onClick: () => toggle(a),
                          children: [c.jsx(Gy, {}), "隱藏元件"],
                        }),
                        c.jsxs("button", {
                          onClick: () => {
                            (m(!1), o(a === "clock" ? "timer" : "links"));
                          },
                          children: [a === "clock" ? "計時設定" : "連接設定", c.jsx(Cd, {})],
                        }),
                      ],
                    }),
                ],
              }),
        ],
      }),
      (a === "core" || a === "processor") && c.jsx(Producer, { g: i, unit: a }),
      c.jsx(ToolTile, { id: a, open: o }),
      c.jsx(Modules, { id: a, g: i }),
      a === "storage" && c.jsx(Storage, { g: i }),
      a === "companion" && c.jsx(Companion, { g: i }),
      a === "research" && c.jsx(Study, { g: i, open: o }),
      a === "clock" && c.jsx(Clock, { g: i, open: o }),
      a === "monitor" &&
        c.jsxs(c.Fragment, {
          children: [
            c.jsxs("div", {
              className: "flexbody",
              children: [
                c.jsx(Vy, {
                  label: "CPU",
                  value: f.cpu ?? 0,
                  limit: 100,
                  color: "core",
                  text: ho(f.cpu),
                }),
                c.jsx(Vy, {
                  label: "RAM",
                  value: f.ram ?? 0,
                  limit: 100,
                  color: "processor",
                  text: ho(f.ram),
                }),
              ],
            }),
            c.jsx("small", { children: "唯讀系統資訊 · 不影響遊戲" }),
          ],
        }),
      a === "pulse" &&
        c.jsxs(c.Fragment, {
          children: [
            c.jsxs("div", {
              className: "flexbody",
              children: [
                c.jsxs("strong", {
                  children: [c.jsx(GeometricOnly, { kind: "pulse" }), "2×"],
                }),
                "能源與運算速度加倍 30 秒",
              ],
            }),
            c.jsx("button", {
              className: "cta",
              title: "能源與運算速度加倍 30 秒",
              disabled: i.at < i.readyAt,
              onClick: () => dispatch({ type: "boost" }),
              children:
                i.at < i.boostUntil
                  ? "加速中 " + Math.ceil((i.boostUntil - i.at) / 1e3) + "s"
                  : i.at < i.readyAt
                    ? "冷卻 " + Math.ceil((i.readyAt - i.at) / 1e3) + "s"
                    : "開始加速",
            }),
          ],
        }),
    ],
  });
}
function Upgrade({ g: a, unit: i }) {
  const r = cost(a, i),
    o = a[i] >= maxLevel,
    f = stats(a),
    h =
      r > f.energyCap
        ? "請先擴充空間"
        : i === "storage"
          ? "下級能源上限 " + fmt(stats({ ...a, storage: a.storage + 1 }).energyCap)
          : i === "core"
            ? "基礎產能 +2/s"
            : "基礎產速 +1/s";
  return c.jsx("button", {
    disabled: o || r > a.energy,
    className: "cta",
    title: h,
    onClick: () => dispatch({ type: "upgrade", key: i }),
    children: o
      ? "已達上限"
      : c.jsxs(c.Fragment, {
          children: [
            c.jsx(Qd, { size: 16 }),
            i === "storage" ? "擴充容量" : "升級",
            c.jsx("span", { className: "divider" }),
            c.jsx(nu, { size: 14, fill: "currentColor" }),
            fmt(r),
          ],
        }),
  });
}
function Producer({ g: a, unit: i }) {
  const r = stats(a),
    o = i === "processor",
    f = o ? r.output : r.input,
    h = o ? a.data : a.energy,
    m = o ? r.dataCap : r.energyCap;
  return c.jsxs(c.Fragment, {
    children: [
      c.jsxs("div", {
        className: "production",
        children: [
          c.jsxs("div", {
            className: "count",
            children: [
              c.jsx("strong", {
                className: fmt(h).length > 5 ? "long" : "",
                children: fmt(h),
              }),
              c.jsx("div", {
                className: "rate",
                children:
                  f > 0
                    ? c.jsxs(c.Fragment, {
                        children: [c.jsx(Ox, { size: 17 }), "+", +f.toFixed(2), " /s"],
                      })
                    : h >= m
                      ? r.recycling
                        ? "回收 " + +r.recycling.toFixed(2) + " /s"
                        : "已滿載"
                      : "已暫停",
              }),
            ],
          }),
          c.jsx("button", {
            title: o ? (a.paused ? "恢復運算" : "暫停運算") : "點擊充能",
            className: "artButton " + (f || r.recycling ? "" : "stalled"),
            onClick: () => dispatch({ type: o ? "pause" : "tap" }),
            children: o
              ? c.jsxs(c.Fragment, {
                  children: [
                    c.jsx(Chip, { level: look(a, i) }),
                    c.jsx("span", {
                      className: "power",
                      children: a.paused ? c.jsx(ug, { size: 11 }) : c.jsx(ig, { size: 11 }),
                    }),
                  ],
                })
              : c.jsxs(c.Fragment, {
                  children: [
                    c.jsx(Reactor, { level: look(a, i), ratio: h / m }),
                    c.jsx("span", { className: "power", children: "+" }),
                  ],
                }),
          }),
        ],
      }),
      c.jsxs("div", {
        className: "meta",
        children: [
          c.jsxs("span", {
            children: [o ? "資料" : "能源", " ", Math.floor((100 * h) / m), "%"],
          }),
          c.jsx("span", {
            children: o
              ? "消耗 " + +((r.output + r.recycling) * r.price).toFixed(2) + " 能源/s"
              : "容量 " + fmt(m),
          }),
        ],
      }),
      c.jsx($d, { ratio: h / m }),
      c.jsx(Upgrade, { unit: i, g: a }),
    ],
  });
}
function $d({ ratio: a }) {
  return c.jsx("div", {
    className: "track",
    children: c.jsx("div", { style: { width: Math.min(100, a * 100) + "%" } }),
  });
}
function Vy({ label: a, value: i, limit: r, color: o, text: f }) {
  const h = o === "core" ? nu : Kd;
  return c.jsxs("div", {
    className: o + " bar",
    children: [
      c.jsxs("div", {
        className: "meta",
        children: [
          c.jsxs("span", { children: [c.jsx(h, { size: 15 }), a] }),
          c.jsx("span", {
            children:
              f ??
              c.jsxs(c.Fragment, {
                children: [fmt(i), " ", c.jsxs("small", { children: ["/ ", fmt(r)] })],
              }),
          }),
        ],
      }),
      c.jsx($d, { ratio: i / r }),
    ],
  });
}
function Storage({ g: a }) {
  const i = stats(a);
  return c.jsxs(c.Fragment, {
    children: [
      c.jsxs("div", {
        className: "stack",
        children: [
          c.jsx(EngineArt, { level: look(a, "storage") }),
          c.jsx("div", {
            children: [a.energy / i.energyCap, a.data / i.dataCap].map((r, o) =>
              c.jsxs(
                "div",
                {
                  className: o ? "processor" : "core",
                  children: [
                    c.jsxs("span", {
                      title: fmt(o ? a.data : a.energy) + " / " + fmt(o ? i.dataCap : i.energyCap),
                      children: [o ? "資料" : "能源", " ", Math.floor(100 * r), "%"],
                    }),
                    c.jsx($d, { ratio: r }),
                  ],
                },
                o,
              ),
            ),
          }),
        ],
      }),
      c.jsx(Upgrade, { unit: "storage", g: a }),
    ],
  });
}
function Companion({ g: a }) {
  const [i, r] = k.useState(""),
    o = k.useRef(0);
  k.useEffect(() => () => clearTimeout(o.current), []);
  function f(h) {
    (dispatch({ type: "pet" }),
      r(reply(h, a)),
      clearTimeout(o.current),
      (o.current = window.setTimeout(() => r(""), 8e3)));
  }
  return c.jsxs(c.Fragment, {
    children: [
      c.jsxs("div", {
        className: a.tech.includes(101) ? "buddy starry" : "buddy",
        children: [
          c.jsxs("button", {
            title: "跟小芽打招呼",
            onClick: () => f(i ? "下一步" : "嗨"),
            children: [
              a.flower >= 0 &&
                c.jsx("span", {
                  className: "blossom",
                  children: c.jsx(gg, { index: a.flower }),
                }),
              c.jsx(Sprout, {
                level: look(a, "companion"),
                mood: i ? "happy" : mood(a),
              }),
            ],
          }),
          c.jsx("div", { "aria-live": "polite", children: i || advice(a) }),
        ],
      }),
      c.jsxs("form", {
        onSubmit: (h) => {
          h.preventDefault();
          const m = h.currentTarget.elements.namedItem("message");
          (f(m.value.trim()), (m.value = ""));
        },
        children: [
          c.jsx("input", {
            name: "message",
            placeholder: "和小芽聊聊…",
            autoComplete: "off",
            maxLength: 80,
          }),
          c.jsx("button", { title: "送出", children: c.jsx(Qd, { size: 16 }) }),
        ],
      }),
    ],
  });
}
function Study({ g: a, open: i }) {
  const geo = useApp().save.sound.appearance === "geometry";
  const r = a.job?.id ?? techs.findIndex((m, p) => available(a, p)),
    o = techs[r],
    f = R3[r] ?? (o ? bo : Da),
    h = !a.job && o && o.cost <= a.data;
  return c.jsxs(c.Fragment, {
    children: [
      c.jsxs("div", {
        className: "study line",
        children: [
          c.jsx("span", {
            className: geo ? "researchDial geoDial" : "researchDial phase" + look(a, "research"),
            style: {
              background:
                "conic-gradient(var(--fill) " +
                (a.job
                  ? (100 * (a.at - a.job.start)) / (a.job.end - a.job.start)
                  : o
                    ? Math.min(100, (100 * a.data) / o.cost)
                    : 100) +
                "%,#eeeaf8 0)",
            },
            children: geo
              ? c.jsx(Glyph, { kind: "research", level: look(a, "research") })
              : look(a, "research") === 1
                ? c.jsx(f, { size: 22 })
                : look(a, "research") === 2
                  ? c.jsx(tg, { size: 22 })
                  : look(a, "research") >= 4
                    ? c.jsx(ResearchGlyph, { level: look(a, "research") })
                    : c.jsx(xo, { size: 20 }),
          }),
          c.jsxs("div", {
            children: [
              c.jsx("b", { children: o?.name ?? "全部研究完成" }),
              c.jsx("small", {
                children: a.job
                  ? "剩 " + Math.ceil((a.job.end - a.at) / 60000) + " 分"
                  : o
                    ? fmt(Math.min(a.data, o.cost)) + " / " + o.cost + " 資料"
                    : "全科技已啟用",
              }),
            ],
          }),
        ],
      }),
      c.jsxs("button", {
        className: "cta",
        onClick: () => (h ? dispatch({ type: "research", id: r }) : i("tree")),
        children: [h ? "立即研究" : "查看科技樹", c.jsx(Vd, { size: 16 })],
      }),
    ],
  });
}
function Clock({ g: a, open: i }) {
  const r = new Date(a.at),
    o = a.timer,
    f = o.end > 0 || o.left !== o.minutes * 60,
    h = Math.ceil(o.end ? (o.end - a.at) / 1e3 : o.left),
    m = r.toTimeString().slice(0, 8);
  return c.jsxs(c.Fragment, {
    children: [
      c.jsxs("div", {
        className: "clockface",
        children: [
          c.jsxs("div", {
            children: [f ? mmss(h) : m.slice(0, 5), !f && c.jsx("span", { children: m.slice(5) })],
          }),
          c.jsx("small", {
            children: f
              ? (o.end ? "專注中" : "已暫停") + " · " + m
              : r.toLocaleDateString("zh-TW", {
                  month: "long",
                  day: "numeric",
                  weekday: "long",
                }),
          }),
        ],
      }),
      c.jsxs("div", {
        className: "timerline",
        children: [
          c.jsxs("button", {
            onClick: () => i("timer"),
            children: [
              c.jsx(StyledIcon, { kind: "clock", classic: c3, size: 15 }),
              o.minutes,
              " 分",
              c.jsx($x, { size: 15 }),
            ],
          }),
          c.jsx("span", { className: "spacer" }),
          f &&
            c.jsx("button", {
              title: "重設",
              onClick: () => dispatch({ type: "resetTimer" }),
              children: c.jsx(t3, { size: 16 }),
            }),
          c.jsx("button", {
            title: o.end ? "暫停" : "開始專注",
            className: "play",
            onClick: () => dispatch({ type: "timer" }),
            children: o.end
              ? c.jsx(ig, { size: 16, fill: "currentColor" })
              : c.jsx(ug, { size: 16, fill: "currentColor" }),
          }),
        ],
      }),
    ],
  });
}

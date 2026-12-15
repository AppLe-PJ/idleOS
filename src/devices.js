const _3 = {
    mirror: "折射鏡",
    capacitor: "電容",
    mixer: "能源分配",
    signal: "訊號",
    amplifier: "增幅器",
    synth: "合成器",
  },
  z3 = {
    mirror: vo,
    capacitor: Zd,
    mixer: Ux,
    signal: sg,
    amplifier: $p,
    synth: vo,
  };
function Modules({ id: a, g: i }) {
  const { save: r } = useApp(),
    o = stats(i);
  switch (a) {
    case "mirror":
      return c.jsxs("button", {
        className: "mirrorButton",
        title: "折射鏡 · 3 結晶換取最多 5,000 資料",
        disabled: i.crystals < 3 || i.data >= o.dataCap,
        onClick: () => dispatch({ type: "mirror" }),
        children: [
          c.jsx(StyledIcon, { kind: a, classic: vo, size: 17 }),
          "3 → " + fmt(Math.min(5000, o.dataCap - i.data)),
        ],
      });
    case "capacitor":
      return c.jsxs(c.Fragment, {
        children: [
          c.jsxs("div", {
            className: "line between",
            children: [
              r.sound.appearance === "geometry"
                ? c.jsx(Glyph, { kind: a, ratio: i.charge / o.reserve })
                : c.jsx("div", {
                    className: "battery",
                    children: Array.from({ length: 12 }, (f, h) =>
                      c.jsx(
                        "i",
                        {
                          className: i.charge * 12 > o.reserve * h ? "lit" : "",
                        },
                        h,
                      ),
                    ),
                  }),
              c.jsxs("b", {
                children: [fmt(i.charge), " ", c.jsxs("small", { children: ["/ ", o.reserve] })],
              }),
            ],
          }),
          c.jsxs("div", {
            className: "pair",
            children: [
              c.jsxs("button", {
                title: "最多存入 " + (100 + modifiers(i.tech).mass) + " 能源",
                disabled: !online(i, 3) || !i.energy || i.charge >= o.reserve,
                onClick: () => dispatch({ type: "charge" }),
                children: [c.jsx(Cx, {}), "儲能"],
              }),
              c.jsxs("button", {
                title: "最多取出 " + (100 + modifiers(i.tech).mass) + " 能源",
                disabled: !online(i, 4) || !i.charge || i.energy >= o.energyCap,
                onClick: () => dispatch({ type: "release" }),
                children: [c.jsx(Qd, {}), "釋放"],
              }),
            ],
          }),
        ],
      });
    case "mixer":
      return c.jsxs(c.Fragment, {
        children: [
          c.jsxs("label", {
            className: "line between",
            children: [
              c.jsx("span", { children: "處理器負載" }),
              c.jsxs("b", { children: [i.mix, "%"] }),
            ],
          }),
          c.jsx("input", {
            type: "range",
            "aria-label": "處理器負載",
            value: i.mix,
            onChange: (f) => dispatch({ type: "mix", value: +f.target.value }),
          }),
          c.jsxs("small", {
            children: [
              "運算 ",
              +((o.output + o.recycling) * o.price).toFixed(2),
              "/s　·　能源淨額",
              " ",
              +(o.input - (o.output + o.recycling) * o.price).toFixed(2),
              "/s",
            ],
          }),
        ],
      });
    case "signal":
      return c.jsxs("button", {
        title: r.sound.events ? (i.signal < 0 ? "關閉隨機訊號" : "領取獎勵") : "開啟訊號",
        className: "eventButton",
        onClick: () =>
          r.sound.events
            ? i.signal < 0
              ? preference({ events: !1 })
              : dispatch({ type: "claim" })
            : preference({ events: !0 }),
        children: [
          c.jsx(StyledIcon, { kind: a, classic: sg, size: 18 }),
          r.sound.events
            ? i.signal < 0
              ? "搜尋 " + Math.ceil((i.nextSignal - i.at) / 1e3) + "s"
              : signalNames[i.signal]
            : "訊號已關閉",
          c.jsx("span", { className: "spacer" }),
          c.jsx("small", {
            children: r.sound.events ? (i.signal < 0 ? "關閉" : "領取") : "開啟",
          }),
        ],
      });
    case "amplifier":
      return c.jsxs(c.Fragment, {
        children: [
          c.jsxs("div", {
            className: "line between",
            children: [
              r.sound.appearance === "geometry"
                ? c.jsx(Glyph, { kind: a })
                : c.jsx(Yx, { size: 17 }),
              "產能 ×1.5 · ",
              modifiers(i.tech).time + (i.tech.includes(9) ? 90 : 45),
              " 秒",
            ],
          }),
          c.jsx("button", {
            className: "cta",
            disabled: i.charge < ampCost(i) || i.ampUntil > i.at || !online(i, 5),
            onClick: () => dispatch({ type: "amplify" }),
            children:
              i.ampUntil > i.at
                ? "剩餘 " + Math.ceil((i.ampUntil - i.at) / 1e3) + "s"
                : "消耗 " + ampCost(i) + " 電容能源",
          }),
        ],
      });
    case "synth":
      return c.jsxs(c.Fragment, {
        children: [
          c.jsx("div", {
            className: "line between",
            children: [
              c.jsx(GeometricOnly, { kind: a }),
              60 - modifiers(i.tech).craft + " 能源 + 30 資料",
            ],
          }),
          c.jsxs("button", {
            className: "cta",
            disabled:
              !online(i, 6) ||
              !online(i, 7) ||
              i.energy < 60 - modifiers(i.tech).craft ||
              i.data < 30,
            onClick: () => dispatch({ type: "craft" }),
            children: ["合成 ", yieldPerCraft(i), " 結晶"],
          }),
        ],
      });
    default:
      return null;
  }
}

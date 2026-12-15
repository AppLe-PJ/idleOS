function Board({ edit: a, open: i, sample: r }) {
  const { save: o, lab: f } = useApp(),
    { game: h, boards: m } = f ? o.lab : o.main,
    p = m[o.mode],
    g = o.mode === "desk",
    v = k.useRef(null),
    [x, b] = k.useState(0);
  k.useLayoutEffect(() => {
    const Q = new ResizeObserver(([et]) => b(Math.floor(et.contentRect.width)));
    return (Q.observe(v.current), () => Q.disconnect());
  }, []);
  const z = x >= 950 ? 16 : x >= 714 ? 12 : x >= 465 ? 8 : 4,
    E = [9, 12, 16][o.sound.density],
    A = "grid" + z,
    _ = p.visible.filter((Q) => unlocked(Q, h)),
    j = _.join(),
    L = k.useMemo(() => place(_, p.layouts[A], z), [j, p, A]);
  function B(Q) {
    const et = Q.map(({ i: ut, x: yt, y: I, w: P, h: Nt }) => ({
      i: ut,
      x: yt,
      y: I,
      w: P,
      h: Nt,
    }));
    JSON.stringify(et) !== JSON.stringify(p.layouts[A]) &&
      boardChange({ layouts: { ...p.layouts, [A]: et } });
  }
  return c.jsx("div", {
    ref: v,
    className: a ? "editing" : "",
    children:
      _.length === 0
        ? c.jsxs("button", {
            className: "empty",
            onClick: () => i("library"),
            children: [c.jsx(fs, {}), "加入元件"],
          })
        : x > 0 &&
          c.jsxs(c.Fragment, {
            children: [
              a &&
                c.jsx("button", {
                  className: "arrange soft",
                  onClick: () => boardChange({ layouts: { ...p.layouts, [A]: [] } }),
                  children: "自動排列",
                }),
              c.jsx(
                t5,
                {
                  width: x,
                  cols: z,
                  compactType: null,
                  transformScale: o.sound.scale / 100,
                  rowHeight: [47, 50, 54][o.sound.density],
                  margin: [E, E],
                  containerPadding: [0, 0],
                  layout: L,
                  draggableHandle: ".handle",
                  draggableCancel: "button",
                  isDraggable: a,
                  isResizable: a,
                  onDragStop: B,
                  onResizeStop: B,
                  children: _.map((Q) =>
                    c.jsx(
                      "div",
                      { children: c.jsx(Card, { id: Q, g: h, sample: r, open: i, edit: a }) },
                      Q,
                    ),
                  ),
                },
                A + o.mode + f,
              ),
            ],
          }),
  });
}

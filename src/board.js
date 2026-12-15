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
  const live = o.sound.living;
  const [height, measure] = k.useState(window.innerHeight);
  k.useEffect(() => {
    if (!g || !live) return;
    const update = () => measure(window.innerHeight);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [g, live]);
  const z = live
      ? x >= 1110
        ? 16
        : x >= 820
          ? 12
          : x >= 552
            ? 8
            : 4
      : x >= 950
        ? 16
        : x >= 714
          ? 12
          : x >= 465
            ? 8
            : 4,
    E = (live ? (g ? [10, 14, 18] : [14, 20, 24]) : [9, 12, 16])[o.sound.density],
    A = (live ? "living" : "grid") + z,
    _ = (live ? orderLiving([...p.visible, ...(p.extras ?? [])]) : p.visible).filter((Q) =>
      unlocked(Q, h),
    ),
    j = _.join(),
    L = k.useMemo(() => place(_, p.layouts[A], z, live), [j, p, A]);
  // Leave room for the native toolbar and the two default desktop widgets.
  const rowLimit = g
    ? Math.max(39, Math.floor(((height * 100) / o.sound.scale - 76 - 7 * E) / 8))
    : 80;
  const rowHeight = Math.min(rowLimit, Math.max(49, Math.round((x + E) / z - E)));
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
                  rowHeight: live ? rowHeight : [47, 50, 54][o.sound.density],
                  margin: [E, E],
                  containerPadding: [0, 0],
                  layout: L,
                  draggableHandle: live ? ".cover" : ".handle",
                  draggableCancel: "button",
                  isDraggable: a,
                  isResizable: a,
                  onDragStop: B,
                  onResizeStop: B,
                  children: _.map((Q) =>
                    c.jsx(
                      "div",
                      {
                        children: c.jsx(live ? LivingCard : Card, {
                          id: Q,
                          g: h,
                          sample: r,
                          open: i,
                          edit: a,
                        }),
                      },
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

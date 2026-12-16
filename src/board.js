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
    L = k.useMemo(
      () =>
        place(_, (renderedBoards.get(p) ?? p.layouts)[A], z, live).map((cell) => ({
          ...cell,
          static: !!p.locks?.[cell.i],
        })),
      [j, p, A],
    );
  const [revision, rollback] = k.useState(0);
  const history = stackFor(p);
  k.useLayoutEffect(() => {
    if (x) renderedBoards.set(p, { ...(renderedBoards.get(p) ?? p.layouts), [A]: cells(L) });
  }, [L, p, A, x]);
  // Leave room for the native toolbar and the two default desktop widgets.
  const rowLimit = g
    ? Math.max(39, Math.floor(((height * 100) / o.sound.scale - 76 - 7 * E) / 8))
    : 80;
  const rowHeight = Math.min(rowLimit, Math.max(49, Math.round((x + E) / z - E)));
  function previewGrid(layout, old, item, dragging = false) {
    const plan = gridPlan(L, item, z, dragging);
    const root = v.current;
    root.classList.toggle("invalidDrop", !plan);
    const grid = root.querySelector(".react-grid-layout");
    const key = JSON.stringify(plan?.swap ?? []);
    if (grid.dataset.preview === key) return;
    grid.dataset.preview = key;
    grid.querySelectorAll(".swapGhost").forEach((el) => el.remove());
    for (const cell of plan?.swap ?? []) {
      const ghost = document.createElement("div");
      ghost.className = "swapGhost";
      ghost.textContent = "交換 · " + ni[cell.i];
      const dx = (x + E) / z,
        dy = (live ? rowHeight : [47, 50, 54][o.sound.density]) + E;
      Object.assign(ghost.style, {
        left: cell.x * dx + "px",
        top: cell.y * dy + "px",
        width: cell.w * dx - E + "px",
        height: cell.h * dy - E + "px",
      });
      grid.appendChild(ghost);
    }
  }
  function settle(layout, old, item, dragging = false) {
    const plan = gridPlan(L, item, z, dragging);
    v.current?.classList.remove("invalidDrop");
    v.current?.querySelectorAll(".swapGhost").forEach((el) => el.remove());
    v.current?.querySelector(".react-grid-layout")?.removeAttribute("data-preview");
    if (!plan) {
      rollback((n) => n + 1);
      toast("位置已占用或鎖定，保留原位", 1500);
      return;
    }
    const next = cells(plan.next);
    if (JSON.stringify(next) !== JSON.stringify(cells(L)))
      boardChange({ layouts: { ...(renderedBoards.get(p) ?? p.layouts), [A]: next } });
  }
  function nudge(e, id) {
    if (!a || !arrows[e.key] || e.target !== e.currentTarget || p.locks?.[id]) return;
    e.preventDefault();
    const [dx, dy] = arrows[e.key],
      old = L.find((t) => t.i === id);
    settle(null, old, { ...old, x: old.x + dx, y: old.y + dy });
  }
  const tools = c.jsxs("div", {
    className: "gridTools",
    children: [
      c.jsx("button", {
        className: "soft",
        onClick: () => boardChange({}, -1),
        disabled: !history.past.length,
        children: "復原",
      }),
      c.jsx("button", {
        className: "soft",
        onClick: () => boardChange({}, 1),
        disabled: !history.future.length,
        children: "重做",
      }),
      c.jsx("button", {
        className: "soft",
        onClick: () =>
          boardChange({
            layouts: { ...renderedBoards.get(p), [A]: cells(L.filter((item) => item.static)) },
          }),
        children: "自動排列",
      }),
      c.jsx("small", { children: "選取後用方向鍵微調，紅色落點無法放置" }),
    ],
  });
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
              a && tools,
              c.jsx(
                t5,
                {
                  width: x,
                  cols: z,
                  compactType: null,
                  allowOverlap: true,
                  onDrag: (l, old, item) => previewGrid(l, old, item, true),
                  onResize: (l, old, item) => previewGrid(l, old, item, false),
                  transformScale: o.sound.scale / 100,
                  rowHeight: live ? rowHeight : [47, 50, 54][o.sound.density],
                  margin: [E, E],
                  containerPadding: [0, 0],
                  layout: L,
                  draggableHandle: live ? ".cover" : ".handle",
                  draggableCancel: "button",
                  isDraggable: a,
                  isResizable: a,
                  onDragStop: (l, old, item) => settle(l, old, item, true),
                  onResizeStop: (l, old, item) => settle(l, old, item, false),
                  children: _.map((Q) =>
                    c.jsx(
                      "div",
                      {
                        tabIndex: a ? 0 : undefined,
                        onKeyDown: (e) => nudge(e, Q),
                        children: [
                          c.jsx(
                            live ? LivingCard : Card,
                            {
                              id: Q,
                              g: h,
                              sample: r,
                              open: i,
                              edit: a,
                            },
                            "card",
                          ),
                          a &&
                            c.jsx(
                              "button",
                              {
                                className: "gridLock",
                                title: (p.locks?.[Q] ? "解除鎖定" : "鎖定") + ni[Q],
                                "aria-pressed": !!p.locks?.[Q],
                                onClick: () =>
                                  boardChange({ locks: { ...p.locks, [Q]: !p.locks?.[Q] } }),
                                children: p.locks?.[Q] ? "已鎖" : "鎖定",
                              },
                              "lock",
                            ),
                        ],
                      },
                      Q,
                    ),
                  ),
                },
                A + o.mode + f + revision,
              ),
            ],
          }),
  });
}

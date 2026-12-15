function place(a, i = [], r, live = false) {
  const o = live
      ? livingSizes
      : {
          core: [4, 3, 3, 3],
          processor: [4, 3, 3, 3],
          companion: [4, 3, 2, 2],
          clock: [4, 1],
          signal: [2, 1],
          mirror: [2, 1],
          note: [1, 1],
          launcher: [1, 1],
          sorter: [1, 1],
          recycler: [1, 1],
          pulse: [2, 2],
          monitor: [4, 2],
        },
    f = [],
    h = (p) =>
      p.x >= 0 &&
      p.y >= 0 &&
      p.x + p.w <= r &&
      f.every((g) => p.x >= g.x + g.w || p.x + p.w <= g.x || p.y >= g.y + g.h || p.y + p.h <= g.y),
    m = a.map((p) => {
      const [g, v, x = g, b = v] = o[p] ?? [4, 2],
        z = i.find((A) => A.i === p),
        E = { i: p, x: 0, y: 0, w: g, h: v, ...z, minW: x, minH: b, maxH: 8 };
      return (
        (!Number.isInteger(E.w) || E.w < x || E.w > r) && (E.w = g),
        (!Number.isInteger(E.h) || E.h < b || E.h > 8) && (E.h = v),
        z && h(E) && f.push(E),
        E
      );
    });
  for (const p of m)
    if (!f.includes(p)) {
      for (p.x = 0, p.y = 0; !h(p);) (p.x++, p.x + p.w > r && ((p.x = 0), p.y++));
      f.push(p);
    }
  return m;
}

// Per-session, per-document history. No game snapshots or save-slot references.
const editHistory = new WeakMap();
function stackFor(value) {
  if (!editHistory.has(value)) editHistory.set(value, { past: [], future: [] });
  return editHistory.get(value);
}
function recordEdit(previous, next, direction = 0) {
  const stack = stackFor(previous);
  if (!direction) {
    stack.past.push(previous);
    if (stack.past.length > 48) stack.past.shift();
    stack.future = [];
  } else {
    const source = direction < 0 ? stack.past : stack.future;
    if (!source.length) return previous;
    (direction < 0 ? stack.future : stack.past).push(previous);
    next = source.pop();
  }
  editHistory.set(next, stack);
  return next;
}
const renderedBoards = new WeakMap();
const arrows = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
function gridBlocked(item, layout, cols) {
  return (
    item.x < 0 ||
    item.y < 0 ||
    item.x + item.w > cols ||
    layout.some(
      (other) =>
        other.i !== item.i &&
        item.x < other.x + other.w &&
        item.x + item.w > other.x &&
        item.y < other.y + other.h &&
        item.y + item.h > other.y,
    )
  );
}
function cells(layout) {
  return layout.map(({ i, x, y, w, h }) => ({ i, x, y, w, h }));
}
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

// A swap is a single edit of two origins. Never resolve collisions by packing.
function gridPlan(layout, item, cols, dragging) {
  if (!item) return null;
  const source = layout.find((r) => r.i === item.i);
  if (!source || source.static) return null;
  if (!gridBlocked(item, layout, cols))
    return { next: layout.map((r) => (r === source ? item : r)) };
  if (!dragging || source.w !== item.w || source.h !== item.h) return null;
  const peer = layout.find(
    (r) =>
      r !== source &&
      ((item.x === r.x && item.y === r.y) ||
        (Math.abs(item.x + item.w / 2 - r.x - r.w / 2) < r.w / 2 &&
          Math.abs(item.y + item.h / 2 - r.y - r.h / 2) < r.h / 2)),
  );
  if (!peer || peer.static) return null;
  const a = { ...source, x: peer.x, y: peer.y },
    b = { ...peer, x: source.x, y: source.y };
  const next = layout.map((r) => (r === source ? a : r === peer ? b : r));
  if (gridBlocked(a, next, cols) || gridBlocked(b, next, cols)) return null;
  return { next, swap: [a, b] };
}

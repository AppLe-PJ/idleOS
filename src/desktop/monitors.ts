// Store logical offsets relative to a work area. The IPC boundary is always physical pixels.
type Display = {
  name: string;
  left: number;
  top: number;
  width: number;
  height: number;
  scale: number;
};
const fallback = () => ({
  name: "",
  left: 0,
  top: 0,
  width: screen.availWidth,
  height: screen.availHeight,
  scale: devicePixelRatio || 1,
});
function normalizeScreens(monitors): Display[] {
  return [...monitors]
    .sort(
      (a, b) =>
        Number(b.position.x === 0 && b.position.y === 0) -
        Number(a.position.x === 0 && a.position.y === 0),
    )
    .map((m, i) => ({
      name: m.name || "Monitor " + (i + 1),
      left: m.workArea.position.x,
      top: m.workArea.position.y,
      width: m.workArea.size.width,
      height: m.workArea.size.height,
      scale: m.scaleFactor || 1,
    }));
}
function findDisplay(name) {
  return deskScreens.find((d) => d.name === name) ?? deskScreens[0] ?? fallback();
}
function onScreen(b: Bounds) {
  const area = (d) =>
    Math.max(0, Math.min(b.x + b.w, d.left + d.width) - Math.max(b.x, d.left)) *
    Math.max(0, Math.min(b.y + b.h, d.top + d.height) - Math.max(b.y, d.top));
  return [...deskScreens].sort((a, b) => area(b) - area(a))[0] ?? fallback();
}
function placeTiles(ids, profile = space()) {
  const positions = {};
  const rows = new Map();
  for (const id of ids) {
    const s = tileSpec(id, profile),
      d = findDisplay(s.monitor);
    const row = rows.get(d.name) ?? { x: 16, y: 16, h: 0 };
    if (row.x + s.width > d.width / d.scale && row.x > 16) {
      row.x = 16;
      row.y += row.h + 8;
      row.h = 0;
    }
    if (row.y + s.height > d.height / d.scale) {
      row.y = 16;
      row.x = 16 + Object.keys(positions).length * 8;
    }
    positions[id] = { x: row.x, y: row.y };
    row.x += s.width + 8;
    row.h = Math.max(row.h, s.height);
    rows.set(d.name, row);
  }
  return positions;
}
function layoutOf(id, s: Options, positions = {}) {
  const { minW, minH } = dimensions(id),
    d = findDisplay(s.monitor);
  const px = (value) => Math.round(value * d.scale);
  const pos = positions[id] ?? { x: 16, y: 16 };
  const w = Math.min(d.width, px(crop(s.width, minW, 1000))),
    h = Math.min(d.height, px(crop(s.height, minH, 900)));
  const x = d.left + crop(px(s.x ?? pos.x), 0, d.width - w);
  const y = d.top + crop(px(s.y ?? pos.y), 0, d.height - h);
  return {
    x,
    y,
    w,
    h,
    min_w: Math.min(w, px(minW)),
    min_h: Math.min(h, px(minH)),
    revision: revisions.get(id) ?? 0,
    locked: !editing && !!s.locked,
    pass: !editing && !!s.pass,
    pin: !!s.pin && desktopState().active !== 1,
  };
}
const revisions = new Map();
function forceLayout() {
  for (const id of [...tileList(), "hub"]) revisions.set(id, (revisions.get(id) ?? 0) + 1);
  Ca({});
}
// The OS owns the drag and pointer offset. Compute a single candidate in
// physical pixels; markers on the moving window preview the eventual drop.
function snapAxis(origin, length, limit, scale, peers, mode, last, resize) {
  const base = resize ? origin + length : origin;
  const result = (offset, line = null) => ({ offset, line });
  if (mode === "free") return result(0);
  if (mode === "grid") {
    const target = Math.round(Math.round(base / (8 * scale)) * 8 * scale);
    return result(target - base, resize ? length : 0);
  }
  const candidates = [];
  function pair(local, target) {
    candidates.push({ offset: target - origin - local, line: local, target });
  }
  if (!resize) {
    pair(0, 0);
    pair(length / 2, limit / 2);
  }
  pair(length, limit);
  for (const [start, size] of peers) {
    for (const edge of [start, start + size]) {
      if (!resize) pair(0, edge);
      pair(length, edge);
    }
    if (!resize) pair(length / 2, start + size / 2);
  }
  const held = candidates.find(
    (c) => c.target === last?.target && c.line === last?.line && Math.abs(c.offset) <= 12 * scale,
  );
  const nearest = candidates.sort((a, b) => Math.abs(a.offset) - Math.abs(b.offset))[0];
  return held ?? (Math.abs(nearest.offset) <= 7 * scale ? nearest : result(0));
}
function dropPosition(id, b, gesture) {
  const d = onScreen(b),
    scale = d.scale,
    p = space();
  const free = (b.alt ?? gesture.free) || id === "hub";
  const mode = free || (gesture.detached && p.snapMode === "smart") ? "free" : p.snapMode;
  const resize = gesture.resize;
  const peers =
    mode === "smart"
      ? tileList()
          .filter((key) => key !== id && findDisplay(tileSpec(key).monitor) === d)
          .map((key) => layoutOf(key, tileSpec(key)))
      : [];
  const x = b.x - d.left,
    y = b.y - d.top;
  const sx = snapAxis(
    x,
    b.w,
    d.width,
    scale,
    peers.map((l) => [l.x - d.left, l.w]),
    mode,
    gesture.sx,
    resize,
  );
  const sy = snapAxis(
    y,
    b.h,
    d.height,
    scale,
    peers.map((l) => [l.y - d.top, l.h]),
    mode,
    gesture.sy,
    resize,
  );
  gesture.sx = sx;
  gesture.sy = sy;
  const { minW, minH } = dimensions(id);
  const width = crop((b.w + (resize ? sx.offset : 0)) / scale, minW, 1000),
    height = crop((b.h + (resize ? sy.offset : 0)) / scale, minH, 900);
  const pos = {
    monitor: d.name,
    x: crop((x + (resize ? 0 : sx.offset)) / scale, 0, Math.max(0, d.width / scale - width)),
    y: crop((y + (resize ? 0 : sy.offset)) / scale, 0, Math.max(0, d.height / scale - height)),
    width,
    height,
  };
  const guide = {
    x: sx.line === null ? null : sx.line / scale,
    y: sy.line === null ? null : sy.line / scale,
    label: resize
      ? Math.round(width) + " × " + Math.round(height)
      : Math.round(pos.x) + " , " + Math.round(pos.y),
  };
  return { pos, guide };
}
function nudgeTile(id, key) {
  const spec = tileSpec(id);
  if (spec.locked && !editing) return;
  const [dx, dy] = arrows[key],
    l = layoutOf(id, spec);
  patchTile(id, dropPosition(id, { ...l, x: l.x + dx, y: l.y + dy }, { free: true }).pos);
}
let nextScreenCheck = 0;
async function checkScreens(force = false) {
  nextScreenCheck = Date.now() + 5000;
  const list = normalizeScreens(await rx().catch(() => []));
  if (!list.length || (!force && JSON.stringify(list) === JSON.stringify(deskScreens))) return;
  deskScreens = list;
  forceLayout();
  if (!hasMain()) return;
  try {
    const p = await we.outerPosition(),
      size = await we.innerSize();
    const d = onScreen({ x: p.x, y: p.y, w: size.width, h: size.height });
    if (!(await we.isMaximized()))
      await we.setPosition(
        new Jn(
          crop(p.x, d.left, d.left + Math.max(0, d.width - size.width)),
          crop(p.y, d.top, d.top + Math.max(0, d.height - size.height)),
        ),
      );
  } catch {}
}

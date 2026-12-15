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
function placeTiles(ids) {
  const positions = {};
  const rows = new Map();
  for (const id of ids) {
    const s = tileSpec(id),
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
function layoutOf(id, s: Options, positions = placeTiles(space().enabled)) {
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
    locked: !editing && !!s.locked,
    pass: !editing && !!s.pass,
    pin: !!s.pin && desktopState().active !== 1,
  };
}
function savedPosition(b: Bounds) {
  const d = onScreen(b);
  const snap = (v) => (space().snap === false ? Math.round(v) : Math.round(v / 8) * 8);
  return {
    monitor: d.name,
    x: snap((b.x - d.left) / d.scale),
    y: snap((b.y - d.top) / d.scale),
    width: Math.round(b.w / d.scale),
    height: Math.round(b.h / d.scale),
  };
}
let nextScreenCheck = 0;
async function checkScreens(force = false) {
  nextScreenCheck = Date.now() + 5000;
  const list = normalizeScreens(await rx().catch(() => []));
  if (!list.length || (!force && JSON.stringify(list) === JSON.stringify(deskScreens))) return;
  deskScreens = list;
  Ca({});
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

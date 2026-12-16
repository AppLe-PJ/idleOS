// Group membership is workspace data. Absolute positions remain authoritative,
// so removing a member never packs the remaining windows into the hole.
function grouped(p) {
  const tiles = { ...p.tiles },
    groups = new Map();
  for (const id of p.enabled) {
    const t = tiles[id];
    if (!t) continue;
    const key = t.group || null;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(id);
  }
  for (const [key, ids] of groups) {
    const x = Math.min(...ids.map((id) => tiles[id].x)),
      y = Math.min(...ids.map((id) => tiles[id].y));
    for (const id of ids) {
      const t = tiles[id],
        joined = key && ids.length > 1;
      tiles[id] = {
        ...t,
        group: joined ? key : null,
        dx: joined ? t.x - x : 0,
        dy: joined ? t.y - y : 0,
      };
    }
  }
  return { ...p, tiles };
}
function firstDock(p) {
  if (p.docked || !p.enabled.length) return p;
  if (p.placed) return { ...p, docked: true };
  const d = findDisplay(""),
    tiles = { ...p.tiles };
  let right = d.width / d.scale - 18,
    y = 60,
    column = 0;
  for (const id of p.enabled) {
    const s = tileSpec(id, p);
    if (y > 60 && y + s.height > d.height / d.scale - 10) {
      right -= column + 8;
      column = 0;
      y = 60;
    }
    tiles[id] = {
      ...tiles[id],
      monitor: d.name,
      x: Math.max(0, right - s.width),
      y,
      group: "initial",
    };
    column = Math.max(column, s.width);
    y += s.height + 8;
  }
  const next = grouped({ ...p, tiles, docked: true });
  return { ...next, checkpoint: snapshotSpace(next) };
}
function members(id) {
  const group = tileSpec(id).group;
  return group ? tileList().filter((key) => tileSpec(key).group === group) : [id];
}
function bars() {
  if (!space().docked) return [];
  return tileList()
    .filter((id) => members(id)[0] === id)
    .map((id) => {
      const keys = members(id),
        rects = keys.map((key) => layoutOf(key, tileSpec(key)));
      const d = onScreen(rects[0]),
        w = Math.round(190 * d.scale),
        h = Math.round(40 * d.scale);
      const x = crop(Math.min(...rects.map((l) => l.x)), d.left, d.left + d.width - w);
      const y = Math.max(d.top, Math.min(...rects.map((l) => l.y)) - h);
      const locked = !editing && keys.some((key) => tileSpec(key).locked);
      const name = "bar" + id;
      return {
        id: name,
        width: 190,
        height: 40,
        keys,
        layout: {
          x,
          y,
          w,
          h,
          min_w: w,
          min_h: h,
          locked,
          pass: false,
          pin: rects.some((l) => l.pin),
          revision: revisions.get(name) ?? 0,
        },
        frame: { id: name, locked, epoch: generation },
      };
    });
}
function barInput(id, body) {
  const bar = bars().find((b) => b.id === id);
  if (!bar) return;
  if (body.kind === "ready") return scheduleSync();
  if (body.epoch !== generation) return;
  if (body.kind === "home") home();
  if (body.kind === "edit") editDesktop(true);
  if (body.kind === "lock") {
    const tiles = { ...space().tiles };
    for (const key of bar.keys) tiles[key] = { ...tiles[key], locked: !bar.frame.locked };
    changeSpace({ tiles });
  }
}
function GroupBar({ frame }) {
  const action = (kind) => requestTile({ kind });
  return (
    <div
      className="groupBar"
      data-testid={frame.id}
      onPointerDown={(e) => {
        if (!frame.locked && !e.target.closest("button")) gestureStart(e, false, true);
      }}
    >
      <button aria-pressed={frame.locked} onClick={() => action("lock")}>
        {frame.locked ? "解鎖" : "鎖定"}
      </button>
      <button title="編輯佈局" onClick={() => action("edit")}>
        <Xy size={14} />
        編輯
      </button>
      <button title="返回主介面" onClick={() => action("home")}>
        <QS size={14} />
        返回
      </button>
    </div>
  );
}
const intersects = (a, b) =>
  a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
function magnet(id, b, gesture) {
  const d = onScreen(b),
    s = d.scale,
    radius = 32 * s,
    gap = Math.round(8 * s);
  const base = layoutOf(id, tileSpec(id)),
    peers = tileList()
      .filter((k) => k !== id)
      .map((key) => ({ key, ...layoutOf(key, tileSpec(key)) }));
  const original = space().tiles;
  const inside = (a) =>
    a.x >= d.left && a.y >= d.top && a.x + a.w <= d.left + d.width && a.y + a.h <= d.top + d.height;
  const locate = (r, g) => ({
    x: (r.x - d.left) / s,
    y: (r.y - d.top) / s,
    monitor: d.name,
    group: g,
  });
  const guide = (r, label, x = null, y = null) => ({
    x,
    y,
    label: label + " · " + Math.round((r.x - d.left) / s) + " , " + Math.round((r.y - d.top) / s),
  });
  const bypass = b.alt ?? gesture.free;
  if (!bypass && space().snapMode === "smart") {
    const target = peers.find(
      (p) =>
        Math.abs(b.x + b.w / 2 - p.x - p.w / 2) < p.w * 0.24 &&
        Math.abs(b.y + b.h / 2 - p.y - p.h / 2) < p.h * 0.24,
    );
    if (target) {
      gesture.snap = null;
      const a = { ...b, x: target.x, y: target.y },
        z = { ...target, x: base.x, y: base.y };
      const blocked =
        target.locked ||
        !inside(a) ||
        !inside(z) ||
        intersects(a, z) ||
        peers.some((q) => q !== target && (intersects(a, q) || intersects(z, q)));
      if (blocked)
        return { preview: base, target, guide: guide(base, "空間不足 · 回原位"), tiles: original };
      return {
        preview: a,
        target,
        exchange: z,
        guide: guide(a, "交換 " + ni[target.key], 0, 0),
        tiles: {
          ...original,
          [id]: { ...original[id], ...locate(a, original[target.key].group) },
          [target.key]: { ...original[target.key], ...locate(z, original[id].group) },
        },
      };
    }
    let best;
    for (const p of peers) {
      if (onScreen(p) !== d) continue;
      for (const vertical of [false, true]) {
        const axis = vertical ? "y" : "x",
          cross = vertical ? "x" : "y",
          side = vertical ? "h" : "w",
          span = vertical ? "w" : "h";
        for (const edge of [p[axis] - gap - b[side], p[axis] + p[side] + gap]) {
          const distance = Math.abs(edge - b[axis]);
          const sticky =
            gesture.snap?.key === p.key && gesture.snap.axis === axis && gesture.snap.edge === edge;
          if (distance > (sticky ? 44 * s : radius)) continue;
          const aligns = [0, 0.5, 1]
            .map((f) => ({ at: Math.round(p[cross] + (p[span] - b[span]) * f), f }))
            .sort((a, z) => Math.abs(a.at - b[cross]) - Math.abs(z.at - b[cross]));
          const align =
              (sticky &&
                aligns.find(
                  (a) => a.at === gesture.snap.at && Math.abs(a.at - b[cross]) <= 44 * s,
                )) ||
              aligns[0],
            near =
              Math.abs(align.at - b[cross]) <=
              (sticky && gesture.snap.at === align.at ? 44 * s : radius);
          const r = { ...b, [axis]: edge, [cross]: near ? align.at : b[cross] };
          if (
            !inside(r) ||
            Math.min(r[cross] + r[span], p[cross] + p[span]) - Math.max(r[cross], p[cross]) <
              12 * s ||
            peers.some((q) => intersects(r, q))
          )
            continue;
          if (best && (best.sticky || (!sticky && best.distance <= distance))) continue;
          const line = edge < p[axis] ? b[side] / s : 0,
            other = near ? (align.f * b[span]) / s : null;
          const group = original[p.key].group ?? crypto.randomUUID();
          best = {
            distance,
            sticky,
            snap: { key: p.key, axis, edge, at: near ? align.at : null },
            preview: r,
            target: p,
            guide: guide(r, "加入 " + ni[p.key], vertical ? other : line, vertical ? line : other),
            tiles: {
              ...original,
              [id]: { ...original[id], ...locate(r, group) },
              [p.key]: { ...original[p.key], group },
            },
          };
        }
      }
    }
    if (best) {
      gesture.snap = best.snap;
      return best;
    }
  }
  gesture.snap = null;
  gesture.detached = space().docked;
  const { pos, guide: preview } = dropPosition(id, b, gesture);
  return {
    preview: layoutOf(id, { ...tileSpec(id), ...pos }),
    guide: preview,
    tiles: { ...original, [id]: { ...original[id], ...pos, group: null } },
  };
}
// During group drags only move the other native surfaces. Windows keeps the
// grabbed one under the cursor until release, then commit one undoable edit.
const liveOffsets = new Map();
function groupDrag(event) {
  const bar = bars().find((x) => x.id === event.id || x.keys.includes(event.id));
  if (!bar || bar.layout.locked) return null;
  const rects = new Map(bar.keys.map((id) => [id, layoutOf(id, tileSpec(id))]));
  rects.set(bar.id, bar.layout);
  return { rects, keys: bar.keys };
}
function translateGroup(gesture, b, held) {
  const { rects, keys } = gesture.bundle,
    source = rects.get(gesture.id);
  const d = onScreen(b),
    scale = d.scale;
  const ratio = scale / onScreen(source).scale;
  const moved = [...rects].map(([id, r]) => ({
    id,
    x: Math.round((r.x - source.x) * ratio),
    y: Math.round((r.y - source.y) * ratio),
    w: Math.round(r.w * ratio),
    h: Math.round(r.h * ratio),
  }));
  const x = crop(
    b.x,
    d.left - Math.min(...moved.map((r) => r.x)),
    d.left + Math.max(0, d.width - Math.max(...moved.map((r) => r.x + r.w))),
  );
  const y = crop(
    b.y,
    d.top - Math.min(...moved.map((r) => r.y)),
    d.top + Math.max(0, d.height - Math.max(...moved.map((r) => r.y + r.h))),
  );
  const tiles = { ...space().tiles };
  for (const r of moved) {
    if (held && r.id !== gesture.id)
      liveOffsets.set(r.id, { x: x + r.x, y: y + r.y, w: r.w, h: r.h });
    if (!held && keys.includes(r.id))
      tiles[r.id] = {
        ...tiles[r.id],
        monitor: d.name,
        x: (x + r.x - d.left) / scale,
        y: (y + r.y - d.top) / scale,
      };
  }
  if (!held) changeSpace({ tiles });
}

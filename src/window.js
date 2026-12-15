const native = nx(),
  we = native ? Lp() : null;
let Ii,
  rs = !1,
  Oy,
  Ry = Promise.resolve();
function displayWindow(a, i) {
  const r = Ry.then(() => cx(a, i));
  return ((Ry = r.catch(() => {})), r);
}
function ox(a) {
  try {
    const i = JSON.parse(localStorage.getItem("bounds-" + a) ?? "null");
    if (i && [i.x, i.y, i.w, i.h].every(Number.isFinite) && i.w > 0 && i.h > 0) return i;
  } catch {}
  return null;
}
async function jd() {
  const a = Ii;
  if (!we || !Ii || rs || (await we.isMaximized()) || (await we.isMinimized())) return;
  const i = await we.outerPosition(),
    r = await we.innerSize();
  a === Ii &&
    !rs &&
    r.width > 0 &&
    r.height > 0 &&
    localStorage.setItem(
      "bounds-" + Ii,
      JSON.stringify({ x: i.x, y: i.y, w: r.width, h: r.height }),
    );
}
async function cx(a, i) {
  if (!(!we || rs)) {
    if (Ii === a) {
      await we.setAlwaysOnTop(a === "desk" && i);
      return;
    }
    (await jd().catch(() => {}), (rs = !0));
    try {
      (await we.isMaximized()) && (await we.unmaximize());
      const r = a === "desk",
        o = ox(a),
        f = await rx(),
        h =
          f.find(
            (E) =>
              o &&
              o.x >= E.workArea.position.x &&
              o.y >= E.workArea.position.y &&
              o.x < E.workArea.position.x + E.workArea.size.width &&
              o.y < E.workArea.position.y + E.workArea.size.height,
          ) ?? f[0],
        { position: m, size: p } = h.workArea,
        g = h.scaleFactor,
        v = Math.min(p.width, o?.w ?? Math.round((r ? 368 : 1200) * g)),
        x = Math.min(p.height, o?.h ?? Math.round((r ? 614 : 830) * g)),
        b = Math.max(
          m.x,
          Math.min(o?.x ?? m.x + (r ? p.width - v - 24 : (p.width - v) / 2), m.x + p.width - v),
        ),
        z = Math.max(m.y, Math.min(o?.y ?? m.y + (p.height - x) / 2, m.y + p.height - x));
      (await we.setMinSize(new ms(320, 320)),
        await we.setSize(new gl(v, x)),
        await we.setPosition(new Jn(Math.round(b), Math.round(z))),
        await we.setAlwaysOnTop(r && i),
        (Ii = a));
    } finally {
      ((rs = !1), await we.show());
    }
  }
}
async function watchWindow(a) {
  if (!we) return;
  const i = () => {
    (clearTimeout(Oy),
      (Oy = window.setTimeout(() => {
        jd().catch(() => {});
      }, 300)));
  };
  (await we.onMoved(i),
    await we.onResized(i),
    await we.onCloseRequested(async (r) => {
      (r.preventDefault(),
        await jd().catch(() => {}),
        ((await a()) || confirm("無法存檔，仍要關閉嗎？")) && (await we.destroy()));
    }));
}

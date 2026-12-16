var k = Ma();
const We = Ud(k),
  Md = new Set();
let _e, Ly, qy;
const gs = () => (_e.lab ? "lab" : "main"),
  vx = () => _e,
  useApp = () => k.useSyncExternalStore(bx, vx);
function bx(a) {
  return (
    Md.add(a),
    () => {
      Md.delete(a);
    }
  );
}
function Ca(a) {
  _e = { ..._e, ...a };
  if (typeof skipPaint !== "undefined" && skipPaint && a.save) return;
  Md.forEach((i) => i());
}
async function saveNow() {
  try {
    return (await persist(_e.save), _e.error && Ca({ error: !1 }), !0);
  } catch {
    return (Ca({ error: !0 }), !1);
  }
}
function toast(a, i = 2800) {
  (clearTimeout(Ly), Ca({ notice: a }), (Ly = window.setTimeout(() => Ca({ notice: "" }), i)));
}
function modify(a, i = !0) {
  if (a.game) {
    const game = a.game;
    let collection = game.collection;
    for (const id of devices) {
      const rank = tier(game, id);
      if (rank > (collection[id] ?? 0)) collection = { ...collection, [id]: rank };
    }
    if (collection !== game.collection) a = { ...a, game: { ...game, collection } };
  }
  const r = gs(),
    o = _e.save;
  (Ca({ save: { ...o, [r]: { ...o[r], ...a } } }), i && saveNow());
}
function refreshGame() {
  const a = _e.save[gs()].game,
    i = advance(a, Date.now()),
    r =
      _e.save.sound.events && i.signal < 0 && i.at >= i.nextSignal ? receive(i, Math.random()) : i;
  if (r.tech.length > a.tech.length) {
    feedback("research", "research");
    toast("研究完成 · " + techs[r.tech.at(-1)].name);
  }
  for (const d of devices)
    if (tier(r, d) > tier(a, d)) feedback("evolve", d, "MK." + marks[tier(r, d) - 1]);
  if (
    (r !== i && toast("收到新訊號 · " + signalNames[r.signal]),
    modify({ game: r }, !1),
    r.timer.done > a.timer.done)
  )
    toast("專注完成！起身走走，讓眼睛休息一下。", 7e3);
  else if (r.at - a.at >= 6e4) {
    const o = Math.floor(r.energy - a.energy);
    toast(
      "歡迎回來 · 能源 " +
        (o >= 0 ? "+" : "") +
        o +
        "　資料 " +
        (r.data >= a.data ? "+" : "") +
        fmt(r.data - a.data),
      6e3,
    );
  }
  return r;
}
function Jp() {
  if (typeof isHost !== "undefined" && isHost) return;
  (clearInterval(qy),
    (qy = window.setInterval(refreshGame, { normal: 1e3, eco: 3e3, gaming: 5e3 }[_e.save.power])));
}
async function initApp(a) {
  if (isHost) a.mode = "full";
  (configureAudio(a.sound),
    document.addEventListener("click", clicks),
    (_e = { save: a, lab: !1, error: !1, notice: "" }),
    refreshGame(),
    Jp(),
    !isHost && setInterval(saveNow, 15e3),
    window.addEventListener("pagehide", saveNow),
    document.addEventListener("visibilitychange", () => {
      (refreshGame(), saveNow());
    }),
    await watchWindow(saveNow),
    await displayWindow(a.mode, a.pin && a.power !== "gaming").catch(() =>
      toast("無法還原視窗位置"),
    ));
  if (isHost) await startHost();
}
function settings(a) {
  if (isHost && a.mode) a = { ...a, mode: "full" };
  const i = { ..._e.save, ...a };
  (Ca({ save: i }),
    Jp(),
    displayWindow(i.mode, i.pin && i.power !== "gaming").catch(() => toast("無法調整視窗")),
    saveNow());
}
function dispatch(a) {
  if (typeof tileId !== "undefined" && tileId) return requestTile({ kind: "action", action: a });
  const i = refreshGame(),
    r = act(i, a);
  if (i === r) {
    toast("目前未達條件");
    return;
  }
  const o = devices.find((h) => tier(r, h) > tier(i, h));
  (a.type === "craft" && feedback("gain", "synth", "+" + (r.crystals - i.crystals) + " 結晶"),
    (a.type === "charge" || a.type === "release") &&
      feedback("gain", "capacitor", a.type === "release" ? "釋放" : "儲能"),
    a.type === "amplify" && feedback("gain", "amplifier", "×1.5"),
    a.type === "claim" &&
      (feedback("gain", "signal"),
      toast(
        "收到 " +
          signalNames[i.signal] +
          " · " +
          (i.signal === 0
            ? "能源 +" + fmt(r.energy - i.energy)
            : i.signal === 1
              ? "資料 +" + fmt(r.data - i.data)
              : "結晶 +" + (r.crystals - i.crystals)),
      )),
    a.type === "mirror" && feedback("gain", "mirror", "+" + fmt(r.data - i.data)),
    a.type === "plant" && feedback("unlock", "companion", "開花！"),
    a.type === "tap" &&
      feedback(
        "gain",
        "core",
        r.energy > i.energy ? "+" + Math.round(r.energy - i.energy) : "已滿",
      ),
    a.type === "pet" &&
      feedback(
        "friend",
        "companion",
        r.bond > i.bond ? "成長 +" + Number((r.bond - i.bond).toFixed(2)) : "♡",
      ),
    a.type === "pause" && feedback("switch", "processor"),
    a.type === "boost" && feedback("gain", "pulse"),
    a.type === "upgrade" && feedback("upgrade", a.key),
    a.type === "research" && !r.job && feedback("research", "research"),
    a.type === "upgrade" && toast(units[a.key] + " 已升至 Lv. " + r[a.key]),
    a.type === "research" &&
      toast(
        (r.job ? "研究開始 · " : "研究完成 · ") +
          techs[a.id].name +
          (stage(r) !== stage(i) ? "　進入" + stages[stage(r) - 1] : ""),
      ),
    a.type === "wear" && feedback("friend", "companion"),
    a.type === "boost" && toast("啟動脈衝 · 30 秒雙倍產能"));
  const f = Object.keys({ ...Xd }).find((h) => !unlocked(h, i) && unlocked(h, r));
  if (
    (f &&
      setTimeout(() => {
        (feedback("unlock"),
          toast(
            "已解鎖" +
              ({
                monitor: "系統監控",
                pulse: "脈衝",
                synth: "合成器",
                amplifier: "增幅器",
              }[f] ?? "新元件") +
              " · 可從元件庫加入",
          ));
      }, 1500),
    o)
  ) {
    const h = "MK." + marks[tier(r, o) - 1];
    (toast(
      "完成進化 · " +
        (o === "companion" ? "小芽" : o === "research" ? "研究室" : units[o]) +
        " " +
        h,
    ),
      setTimeout(() => feedback("evolve", o, h), 100));
  }
  modify({ game: r });
}
function preference(a) {
  if (typeof tileId !== "undefined" && tileId) return requestTile({ kind: "events", on: a.events });
  const i = { ..._e.save.sound, ...a };
  (configureAudio(i), Ca({ save: { ..._e.save, sound: i } }), saveNow());
}
function preview(a, i, r) {
  if (!_e.lab) return;
  const o = refreshGame(),
    f = r ?? steps[a][i],
    h = {
      ...o,
      skins: { ...o.skins, [a]: r === undefined ? i + 1 : 0 },
      ...(a === "companion"
        ? { bond: f }
        : a === "research"
          ? { queue: [], job: null, tech: techs.slice(0, f).map((p, g) => g) }
          : { [a]: f }),
    },
    m = stats(h);
  (modify({
    game: {
      ...h,
      energy: Math.min(m.energyCap, o.energy),
      charge: Math.min(m.reserve, o.charge),
      data: Math.min(m.dataCap, o.data),
    },
  }),
    r === void 0 &&
      (_e.save.lab.boards[_e.save.mode].visible.includes(a) || toggle(a),
      setTimeout(() => feedback("evolve", a, "MK." + marks[i]), 120)));
}
const Xd = { mirror: 111, monitor: 0, pulse: 5, amplifier: 8, synth: 11 };
function unlocked(a, i) {
  const r = Xd[a];
  return r === void 0 || i.tech.includes(r);
}
function saveTools(a) {
  modify({ tools: { ..._e.save[gs()].tools, ...a } });
}
function boardChange(a, direction = 0) {
  const i = _e.save[gs()].boards,
    r = _e.save.mode;
  const board = i[r],
    layouts = renderedBoards.get(board) ?? board.layouts;
  const before = { ...board, layouts };
  editHistory.set(before, stackFor(board));
  const next = recordEdit(before, { ...before, ...a }, direction);
  modify({ boards: { ...i, [r]: next } });
}
function toggle(a) {
  const i = _e.save[gs()].boards[_e.save.mode],
    r = i.visible.includes(a) ? i.visible.filter((o) => o !== a) : [...i.visible, a];
  if (extraIds.includes(a)) {
    const old = _e.save[gs()].boards[_e.save.mode].extras ?? [];
    boardChange({
      extras: old.includes(a) ? old.filter((d) => d !== a) : [...old, a],
    });
  } else boardChange({ visible: r });
}
function developer(a) {
  if (a === "switch") {
    (Ca({ lab: !_e.lab }), refreshGame(), toast(_e.lab ? "已進入測試存檔" : "已回到正式存檔"));
    return;
  }
  if (!_e.lab) return;
  const i = refreshGame();
  if (typeof a == "number") {
    modify({ game: fixture(a, Date.now()), boards: defaults() });
    return;
  }
  if (a === "show") {
    const r = {
      ...fixture(4, Date.now()),
      tech: techs.map((o, f) => f),
      storage: 6,
      processor: 8,
      bond: 21,
      blooms: 4,
      crystals: 12,
      flower: 3,
      energy: 2350,
      data: 850,
      charge: 600,
    };
    modify({
      game: r,
      boards: {
        ..._e.save.lab.boards,
        [_e.save.mode]: {
          visible: [
            ...widgetIds.slice(0, 12),
            "amplifier",
            "synth",
            "pulse",
            "monitor",
            "sorter",
            "recycler",
            "mirror",
          ],
          layouts: {},
        },
      },
    });
    return;
  }
  if (a === "event") {
    modify({
      game: receive({ ...i, nextSignal: i.at, signal: -1 }, Math.random()),
    });
    return;
  }
  if (
    (a === "fill" &&
      modify({
        game: {
          ...i,
          crystals: 99,
          charge: stats(i).reserve,
          energy: stats(i).energyCap,
          data: stats(i).dataCap,
        },
      }),
    a === "unlock" &&
      modify({
        game: { ...i, job: null, queue: [], tech: techs.map((r, o) => o) },
      }),
    a === "skip")
  ) {
    const r = (o) => (o ? o - 36e5 : 0);
    modify({
      game: advance(
        {
          ...i,
          at: r(i.at),
          nextAuto: r(i.nextAuto),
          job: i.job ? { ...i.job, start: r(i.job.start), end: r(i.job.end) } : null,
          boostUntil: r(i.boostUntil),
          readyAt: r(i.readyAt),
          ampUntil: r(i.ampUntil),
          nextSignal: r(i.nextSignal),
          timer: { ...i.timer, end: r(i.timer.end) },
        },
        i.at,
      ),
    });
  }
}

function patchGame(change) {
  modify({ game: { ...refreshGame(), ...change } });
}

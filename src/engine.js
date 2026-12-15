const techs = [
    { name: "高效發電", detail: "核心產能 +50%，解鎖系統監控元件", cost: 25, deps: [] },
    { name: "低耗運算", detail: "每份資料所需能源由 2 降至 1", cost: 65, deps: [0] },
    { name: "立體儲存", detail: "能源與資料容量加倍", cost: 80, deps: [0] },
    { name: "並行處理", detail: "處理器最高產速加倍", cost: 180, deps: [1] },
    { name: "深度休眠", detail: "離線收益上限延長至 24 小時", cost: 240, deps: [2] },
    { name: "脈衝共振", detail: "解鎖脈衝元件，主動加速生產", cost: 500, deps: [3, 4] },
    { name: "觸控感應", detail: "手動充能變為 3 倍", cost: 45, deps: [0] },
    { name: "高密電容", detail: "備用能源上限 300 → 900", cost: 95, deps: [6] },
    { name: "增幅線圈", detail: "解鎖增幅器，轉換電容能源為產能增益", cost: 145, deps: [7] },
    { name: "磁場延展", detail: "增幅時間由 45 延長至 90 秒", cost: 420, deps: [8] },
    { name: "向量運算", detail: "處理器最大產速再增加 50%", cost: 350, deps: [3] },
    { name: "結晶合成", detail: "解鎖合成器，可製造培育用結晶", cost: 50, deps: [0] },
    { name: "雙晶結構", detail: "每次合成得到 2 顆結晶", cost: 150, deps: [11] },
    { name: "模組回用", detail: "三種設備升級費用降低 20%", cost: 260, deps: [12] },
    { name: "空間折疊", detail: "能源與資料容量再翻倍", cost: 580, deps: [13] },
    { name: "專注採集", detail: "每回專注完成時得到 1 顆結晶", cost: 195, deps: [12] },
    { name: "訊號解碼", detail: "每次收到的隨機獎勵加倍", cost: 65, deps: [0] },
    { name: "共感學習", detail: "小芽互動成長值加倍", cost: 315, deps: [15] },
    { name: "滿載回充", detail: "自動將溢出能源轉入電容", cost: 170, deps: [16] },
    { name: "脈衝調度", detail: "脈衝冷卻從 120 縮短到 60 秒", cost: 820, deps: [5] },
  ],
  routes = [
    "核心 → 能源庫",
    "能源庫 → 處理器",
    "處理器 → 資料庫",
    "能源庫 → 電容",
    "電容 → 能源庫",
    "電容 → 增幅器",
    "資料庫 → 合成器",
    "能源庫 → 合成器",
  ],
  units = { core: "能源核心", processor: "處理器", storage: "儲存空間" };
function fresh(a) {
  return {
    at: a,
    energy: 80,
    data: 10,
    flower: -1,
    crystals: 0,
    charge: 0,
    ampUntil: 0,
    mix: 100,
    blooms: 0,
    signal: -1,
    nextSignal: a + 3e4,
    received: 0,
    crafted: 0,
    taps: 0,
    bond: 0,
    paused: !1,
    core: 1,
    processor: 1,
    storage: 1,
    tech: [],
    automatic: !0,
    links: routes.map(() => !0),
    boostUntil: 0,
    readyAt: 0,
    timer: { end: 0, left: 1500, minutes: 25, done: 0 },
  };
}
const online = (a, i) => a.automatic || (a.links[i] ?? !0),
  stage = (a) => (a.tech.includes(5) ? 4 : a.tech.length >= 3 ? 3 : a.tech.length ? 2 : 1),
  stages = ["初始啟動", "穩定運轉", "協同運算", "脈衝時代"],
  cost = (a, i) =>
    Math.round(
      { core: 35, processor: 55, storage: 100 }[i] *
        1.62 ** (a[i] - 1) *
        (a.tech.includes(13) ? 0.8 : 1),
    ),
  maxLevel = 24,
  offlineLimit = (a) => (a.tech.includes(4) ? 86400 : 28800);
function stats(a) {
  const i = a.tech.includes(2) ? 2 : 1,
    r = (a.tech.includes(14) ? 2 : 1) * 2 ** (a.storage - 1) * i,
    o = 500 * r,
    f = 200 * r,
    h = (a.boostUntil > a.at ? 2 : 1) * (a.ampUntil > a.at ? 1.5 : 1),
    m = online(a, 0)
      ? (2 + 2 * a.core) * h * (a.flower === 0 ? 1.25 : 1) * (a.tech.includes(0) ? 1.5 : 1)
      : 0,
    p = a.tech.includes(1) ? 1 : 2,
    g =
      !a.paused && online(a, 1) && online(a, 2)
        ? ((a.processor * (a.flower === 1 ? 1.25 : 1) * a.mix) / 100) *
          (a.tech.includes(10) ? 1.5 : 1) *
          h *
          (a.tech.includes(3) ? 2 : 1)
        : 0,
    v = a.data >= f ? 0 : a.energy < 1e-6 ? Math.min(m / p, g) : g;
  return {
    reserve: a.tech.includes(7) ? 900 : 300,
    energyCap: o,
    dataCap: f,
    input: m,
    rate: g,
    price: p,
    output: v,
  };
}
function produce(a, i) {
  const r = (i - a.at) / 1e3,
    { reserve: o, input: f, price: h, rate: m, energyCap: p, dataCap: g } = stats(a),
    v = a.energy + f * r,
    x = Math.min(m * r, v / h, g - a.data);
  return {
    ...a,
    at: i,
    charge:
      a.tech.includes(18) && online(a, 3)
        ? Math.min(o, a.charge + Math.max(0, v - x * h - p))
        : a.charge,
    energy: Math.min(p, Math.max(0, v - x * h)),
    data: a.data + x,
  };
}
function advance(a, i) {
  if (i <= a.at) return a;
  let r = a;
  const o = Math.min(i, r.at + offlineLimit(r) * 1e3);
  for (const f of [r.boostUntil, r.ampUntil].sort((h, m) => h - m))
    f > r.at && f < o && (r = produce(r, f));
  return (
    (r = produce(r, o)),
    (r.at = i),
    r.timer.end &&
      i >= r.timer.end &&
      (r.tech.includes(15) && r.crystals++,
      (r.timer = { ...r.timer, done: r.timer.done + 1, end: 0, left: r.timer.minutes * 60 })),
    r
  );
}
function available(a, i) {
  return !a.tech.includes(i) && techs[i].deps.every((r) => a.tech.includes(r));
}
function act(a, i) {
  switch (i.type) {
    case "tap":
      return {
        ...a,
        taps: a.taps + 1,
        energy: Math.min(
          stats(a).energyCap,
          a.energy + (a.flower === 2 ? 4 : 2) * a.core * (a.tech.includes(6) ? 3 : 1),
        ),
      };
    case "charge": {
      const r = Math.min(100, a.energy, stats(a).reserve - a.charge);
      return online(a, 3) && r > 0 ? { ...a, energy: a.energy - r, charge: a.charge + r } : a;
    }
    case "release": {
      const r = Math.min(100, a.charge, stats(a).energyCap - a.energy);
      return online(a, 4) && r > 0 ? { ...a, energy: a.energy + r, charge: a.charge - r } : a;
    }
    case "amplify":
      return online(a, 5) && a.tech.includes(8) && a.charge >= ampCost(a) && a.ampUntil <= a.at
        ? {
            ...a,
            charge: a.charge - ampCost(a),
            ampUntil: a.at + (a.tech.includes(9) ? 9e4 : 45e3),
          }
        : a;
    case "craft":
      return online(a, 6) && online(a, 7) && a.tech.includes(11) && a.data >= 30 && a.energy >= 60
        ? {
            ...a,
            data: a.data - 30,
            energy: a.energy - 60,
            crafted: a.crafted + 1,
            crystals: a.crystals + yieldPerCraft(a),
          }
        : a;
    case "mix":
      return Number.isFinite(i.value) ? { ...a, mix: Math.min(100, Math.max(0, i.value)) } : a;
    case "wear":
      return Number.isInteger(i.index) && i.index >= 0 && i.index < Math.min(6, a.blooms)
        ? { ...a, flower: i.index }
        : a;
    case "plant":
      return a.crystals >= seedCost(a)
        ? {
            ...a,
            crystals: a.crystals - seedCost(a),
            flower: a.blooms % 6,
            blooms: a.blooms + 1,
            bond: a.bond + 3,
          }
        : a;
    case "claim": {
      if (a.signal < 0) return a;
      const r = a.tech.includes(16) ? 2 : 1,
        o = stats(a),
        f =
          a.signal === 0
            ? { energy: Math.min(a.energy + r * 75, o.energyCap) }
            : a.signal === 1
              ? { data: Math.min(a.data + r * 25, o.dataCap) }
              : { crystals: a.crystals + r };
      return f.energy === a.energy || f.data === a.data
        ? a
        : { ...a, ...f, received: a.received + 1, signal: -1, nextSignal: a.at + 9e4 };
    }
    case "pet":
      return { ...a, bond: a.bond + (a.flower === 4 ? 2 : 1) * (a.tech.includes(17) ? 2 : 1) };
    case "pause":
      return { ...a, paused: !a.paused };
    case "upgrade": {
      const r = cost(a, i.key);
      return a.energy < r || a[i.key] >= maxLevel
        ? a
        : { ...a, energy: a.energy - r, [i.key]: a[i.key] + 1 };
    }
    case "research":
      return !available(a, i.id) || a.data < techs[i.id].cost
        ? a
        : { ...a, data: a.data - techs[i.id].cost, tech: [...a.tech, i.id] };
    case "link":
      return routes[i.id]
        ? {
            ...a,
            automatic: !1,
            links: routes.map((r, o) => (o === i.id ? !online(a, o) : online(a, o))),
          }
        : a;
    case "auto":
      return { ...a, automatic: !a.automatic };
    case "boost":
      return !a.tech.includes(5) || a.at < a.readyAt
        ? a
        : { ...a, boostUntil: a.at + 3e4, readyAt: a.at + (a.tech.includes(19) ? 6e4 : 12e4) };
    case "minutes":
      return [1, 15, 25, 45].includes(i.value)
        ? { ...a, timer: { ...a.timer, end: 0, left: i.value * 60, minutes: i.value } }
        : a;
    case "resetTimer":
      return { ...a, timer: { ...a.timer, end: 0, left: a.timer.minutes * 60 } };
    case "timer": {
      const r = a.timer;
      return {
        ...a,
        timer: r.end
          ? { ...r, end: 0, left: (r.end - a.at) / 1e3 }
          : { ...r, end: a.at + 1e3 * r.left },
      };
    }
  }
}
function fixture(a, i) {
  const r = fresh(i),
    o = [1, 3, 6, 10][a - 1];
  return {
    ...r,
    core: o,
    processor: o,
    storage: a,
    energy: 100 * a,
    data: a === 1 ? 10 : 100 * a,
    tech: techs.slice(0, [0, 1, 3, 6][a - 1]).map((f, h) => h),
  };
}
const fmt = (a) =>
    a >= 1e6
      ? (a / 1e6).toFixed(2) + "M"
      : a >= 1e4
        ? (a / 1e3).toFixed(1) + "k"
        : Math.floor(a).toLocaleString("en"),
  mmss = (a) => [Math.floor(a / 60), a % 60].map((i) => String(i).padStart(2, "0")).join(":"),
  seedCost = (a) => 3 + 2 * Math.floor(a.blooms / 6),
  signalNames = ["日光補給", "資料漂流瓶", "結晶雨"];
function receive(a, i) {
  return a.signal < 0 && a.at >= a.nextSignal ? { ...a, signal: Math.floor(i * 3) } : a;
}
const yieldPerCraft = (a) => (a.tech.includes(12) ? 2 : 1) + (a.flower === 3 ? 1 : 0),
  ampCost = (a) => (a.flower === 5 ? 30 : 60);

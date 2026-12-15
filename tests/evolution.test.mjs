import { model } from "./model.mjs";
import test from "node:test";
import assert from "node:assert/strict";
const {
  fresh,
  advance,
  act,
  cost,
  available,
  automate,
  reconstruct,
  techs,
  branches,
  modifiers,
  simulate,
  stats,
  tier,
  migrate,
  receive,
  reply,
  effective,
} = model;
const all = techs.map((t) => t.id);
test("permanent IDs, branch totals and acyclic prerequisites", () => {
  assert.deepEqual(
    branches.map((_, i) => techs.filter((n) => n.branch === i).length),
    [20, 20, 15, 15, 15, 15, 10, 10],
  );
  assert.deepEqual(
    all,
    Array.from({ length: 120 }, (_, i) => i),
  );
  assert(techs.every((n) => n.deps.every((i) => i >= 0 && i < n.id)));
  assert.equal(new Set(techs.map((n) => n.name)).size, 120);
});
function measure(g, key) {
  const s = stats(g);
  const run = (k) => automate({ ...g, policy: { ...g.policy, [k]: true } });
  switch (key) {
    case "input":
    case "link":
    case "garden":
      return s.input;
    case "rate":
    case "relay":
      return s.rate;
    case "charge":
      return s.reserve;
    case "stock":
      return s.energyCap;
    case "memory":
      return s.dataCap;
    case "eff":
      return s.price;
    case "tap":
      return act(g, { type: "tap" }).energy;
    case "bond":
      return act(g, { type: "pet" }).bond;
    case "mass":
      return act(g, { type: "charge" }).charge;
    case "time":
      return act(g, { type: "amplify" }).ampUntil;
    case "autoPulse":
      return run("autoPulse").boostUntil;
    case "autoCraft":
      return automate({ ...g, data: s.dataCap, policy: { ...g.policy, autoCraft: true } }).crafted;
    case "craft":
      return act(g, { type: "craft" }).energy;
    case "yield":
      return act(g, { type: "craft" }).crystals;
    case "cool":
      return act(g, { type: "boost" }).readyAt;
    case "bonus":
      return act({ ...g, signal: 2 }, { type: "claim" }).crystals;
    case "study":
      return act({ ...g, tech: g.tech.filter((id) => id !== 0) }, { type: "research", id: 0 })
        .crystals;
    case "power":
      return reconstruct(g).permanent;
    case "offline":
      return effective(g, 100000);
    case "focus":
      return advance(act(g, { type: "timer" }), g.at + 1500000).crystals;
    case "queue":
      return act({ ...g, tech: g.tech.filter((i) => i !== 119) }, { type: "queue", id: 119 }).queue
        .length;
    case "science":
      return act(
        { ...g, data: 1000000, tech: g.tech.filter((i) => i !== 119) },
        { type: "research", id: 119 },
      ).job?.end;
    case "balance":
      return stats({ ...g, reservePct: 90, policy: { ...g.policy, balance: true } }).rate;
    case "schedule":
      return stats({
        ...g,
        scheduleStart: 0,
        scheduleEnd: 1,
        policy: { ...g.policy, schedule: true },
      }).rate;
    case "upgrade":
    case "helper": {
      const r = run(key);
      return r.core + r.processor + r.storage;
    }
    case "night":
      return advance(
        { ...g, nextAuto: g.at + 120000, policy: { ...g.policy, night: true, autoPulse: true } },
        g.at + 121000,
      ).readyAt;
    case "convert":
      return act(g, { type: "mirror" }).data;
    case "rare":
      return receive({ ...g, nextSignal: 0 }, 0.95).signal;
    case "aura":
      return modifiers(g.tech).aura;
    case "talk":
      return reply("星空", g);
    default:
      throw Error(key);
  }
}
for (const t of techs)
  test("prerequisite, cost, duration and effect · " + t.name, () => {
    const base = { ...fresh(0), storage: 60, tech: all.slice(0, t.id), data: t.cost };
    for (const dep of t.deps) {
      const locked = { ...base, tech: base.tech.filter((i) => i !== dep) };
      assert(!available(locked, t.id));
      assert.equal(act(locked, { type: "research", id: t.id }), locked);
    }
    const poor = { ...base, data: t.cost - 1 };
    assert.equal(act(poor, { type: "research", id: t.id }), poor);
    const start = act(base, { type: "research", id: t.id });
    assert.equal(start.data, 0);
    if (t.seconds) {
      assert.equal(start.job.id, t.id);
      assert(!advance(start, start.job.end - 1).tech.includes(t.id));
    }
    const done = advance(start, start.job?.end ?? 0);
    assert.deepEqual(done.tech, [...base.tech, t.id]);
    assert.equal(act(done, { type: "research", id: t.id }), done);
    const g = {
      ...fresh(new Date(2026, 5, 5, 13).getTime()),
      tech: all,
      core: 5,
      processor: 5,
      storage: 8,
      energy: 10000,
      data: 5000,
      crystals: 5,
      charge: 100,
      blooms: 4,
    };
    const before = { ...g, tech: all.filter((i) => i !== t.id) };
    if (t.effect) {
      assert(
        Math.abs(modifiers(g.tech)[t.effect] - modifiers(before.tech)[t.effect] - t.amount) < 1e-6,
      );
      assert.notEqual(measure(g, t.effect), measure(before, t.effect));
    } else {
      const checks = [
        (x) => stats(x).input,
        (x) => stats(x).price,
        (x) => stats(x).energyCap,
        (x) => stats(x).rate,
        (x) => effective(x, 100000),
        (x) => act(x, { type: "boost" }).boostUntil,
        (x) => measure(x, "tap"),
        (x) => stats(x).reserve,
        (x) => measure(x, "time"),
        (x) => measure(x, "time"),
        (x) => stats(x).rate,
        (x) => act(x, { type: "craft" }).crafted,
        (x) => measure(x, "yield"),
        (x) => cost(x, "core"),
        (x) => stats(x).dataCap,
        (x) => measure(x, "focus"),
        (x) => measure(x, "bonus"),
        (x) => measure(x, "bond"),
        (x) =>
          advance({ ...x, energy: stats(x).energyCap, data: stats(x).dataCap }, x.at + 1000).charge,
        (x) => measure(x, "cool"),
      ];
      assert.notEqual(checks[t.id](before), checks[t.id](g));
    }
  });
test("queue order and offline opt-in", () => {
  const g = { ...fresh(0), tech: [0, 76, 77, 78, 79, 80], data: 5000, storage: 5 };
  assert.equal(act(g, { type: "queue", id: 21 }), g);
  const queued = act(act(g, { type: "queue", id: 20 }), { type: "queue", id: 21 });
  assert.deepEqual(act(queued, { type: "queue", id: 20 }).queue, []);
  assert.deepEqual(advance(queued, 3600000).queue, [20, 21]);
  const done = advance({ ...queued, policy: { ...g.policy, night: true } }, 3600000);
  assert.deepEqual(done.tech.slice(-2), [20, 21]);
  assert.deepEqual(done.queue, []);
});
test("legacy capacity, timer, save fields and both profiles survive upgrades", () => {
  for (const version of [1, 2]) {
    const slot = {
      game: { at: 125, storage: 24, tech: [0, 2], timer: fresh(0).timer },
      boards: { full: { layouts: {} }, desk: { layouts: {} } },
    };
    const save = migrate(JSON.stringify({ version, main: slot, lab: slot }));
    for (const { game: g } of [save.main, save.lab]) {
      assert.equal(stats(g).energyCap, 500 * 2 ** 24);
      assert(stats({ ...g, storage: 25 }).energyCap > stats(g).energyCap);
      assert.equal(g.at, 125);
      assert.deepEqual(g.queue, []);
    }
  }
});
test("long absence decays continuously and capacity still binds", () => {
  const g = fresh(0),
    week = 604800;
  assert.equal(effective(g, 3600), 3600);
  assert(effective(g, week * 5) > effective(g, week * 4));
  assert(
    effective(g, week * 5) - effective(g, week * 4) < effective(g, week * 2) - effective(g, week),
  );
  assert.equal(advance(g, 30 * 86400000).data, 200);
});
test("growth cadence", () => {
  for (const m of [5, 30, 240])
    for (const h of [1, 24, 168, 720]) {
      const { game: g, finished, starved, full, waiting } = simulate(h, m, 1800000000000);
      console.log(
        [
          m,
          h,
          g.tech.length,
          g.core,
          g.processor,
          g.storage,
          finished,
          starved,
          full,
          waiting,
        ].join(","),
      );
      assert(g.energy >= 0 && g.data >= 0);
      if (h === 720) assert(finished >= 336 && finished <= 672);
    }
});
test("level cap, endless research and legacy unlocks survive reconstruction", () => {
  const g = {
    ...fresh(0),
    core: 100,
    processor: 100,
    storage: 100,
    bond: 300,
    tech: all,
    energy: 1e9,
    data: 1e9,
  };
  assert.equal(act(g, { type: "upgrade", key: "core" }), g);
  assert.equal(act({ ...g, core: 99 }, { type: "upgrade", key: "core" }).core, 100);
  assert(stats(act(g, { type: "endless" })).input > stats(g).input);
  const reset = reconstruct(g);
  for (const d of ["core", "processor", "storage", "companion", "research"]) {
    assert.equal(tier(g, d), 6);
    assert.equal(reset.collection[d], 6);
    assert.deepEqual(stats({ ...g, skins: { [d]: 2 } }), stats(g));
  }
  assert.equal(reset.core, 1);
  assert.deepEqual(reset.tech, []);
  assert(stats(reset).input > stats(fresh(0)).input);
  assert.equal(reconstruct(fresh(0)).cycles, 0);
});
test("overflow requires full research, power, data, processor and both synth links", () => {
  const seed = {
    ...fresh(0),
    tech: all,
    overflow: true,
    core: 100,
    processor: 100,
    storage: 100,
    surplus: 21599,
  };
  const s = stats(seed),
    full = { ...seed, data: s.dataCap };
  const result = advance(full, 1000);
  assert.equal(result.crystals, 1);
  assert.equal(result.recovered, 1);
  assert.equal(result.surplus, 0);
  assert.equal(result.data, s.dataCap);
  assert.equal(result.energy, seed.energy + s.input - s.price);
  for (const change of [
    { overflow: false },
    { tech: all.slice(0, -1) },
    { paused: true },
    { mix: 0 },
    { data: 0 },
    ...[0, 1, 2, 6, 7].map((idx) => ({
      automatic: false,
      links: seed.links.map((_, i) => i !== idx),
    })),
  ]) {
    const g = advance({ ...full, ...change }, 1000);
    assert.equal(g.crystals, 0);
    assert.equal(g.surplus, 21599);
  }
  const half = { ...full, data: full.data - s.rate / 2, surplus: 0 };
  assert.equal(advance(half, 1000).surplus, 0.5);
  const low = { ...full, core: 1, energy: 0, surplus: 0 };
  low.data -= (stats(low).input / stats(low).price) * 2;
  const slow = advance(low, 3000);
  assert(Math.abs(slow.surplus - 1) < 0.00001);
  assert(reply("回收", slow).includes("結晶"));
  const offline = advance({ ...full, surplus: 0 }, 86400000);
  assert.equal(offline.crystals, Math.floor(effective(full, 86400) / 21600));
  assert.equal(reconstruct(result).overflow, false);
});
test("overflow cadence comparison against the three V0.3.0 baselines", () => {
  for (const [m, expected, before, after, n] of [
    [5, 460, 242, 2222, 30],
    [30, 476.5, 40, 347, 28],
    [240, 660, 4, 7, 4],
  ]) {
    const off = simulate(720, m, 1800000000000),
      on = simulate(720, m, 1800000000000, true);
    for (const run of [on, off]) {
      assert.equal(run.finished, expected);
      assert.equal(run.fullBefore, before);
      assert.equal(run.full - run.fullBefore, after);
    }
    assert.deepEqual(on.game.tech, off.game.tech);
    assert.equal(on.game.recovered, n);
    assert.equal(on.game.crystals - off.game.crystals, n);
    console.log({ minutes: m, before, after, extra: n });
  }
});
test("V0.3.0 profile gains only default fields, including independent overflow settings", () => {
  const profile = () => ({
    game: {
      ...fresh(10),
      tech: all,
      skins: { processor: 4 },
      surplus: undefined,
      overflow: undefined,
      recovered: undefined,
    },
    boards: { full: {}, desk: {} },
    tools: { note: "test", tasks: [] },
  });
  const s = migrate(
    JSON.stringify({ version: 3, main: profile(), lab: profile(), sound: { hue: 58, mute: true } }),
  );
  assert.equal(s.sound.appearance, "geometry");
  assert.equal(s.sound.hue, 58);
  assert.equal(s.sound.mute, true);
  for (const slot of [s.main, s.lab]) {
    assert.equal(slot.game.overflow, false);
    assert.equal(slot.game.surplus, 0);
    assert.equal(slot.game.recovered, 0);
    assert.deepEqual(slot.game.tech, all);
    assert.equal(slot.game.skins.processor, 4);
    assert.equal(slot.tools.note, "test");
  }
});

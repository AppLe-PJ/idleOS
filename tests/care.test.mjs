import test from "node:test";
import assert from "node:assert/strict";
import { model as m } from "./model.mjs";
const start = new Date(2026, 0, 5, 9).getTime();
const pet = (g) => m.act(g, { type: "pet" });
const all = m.techs.map((t) => t.id);
for (const amount of [100, 1000])
  test(amount + " pets with and without all bonuses", () => {
    for (const tech of [[], all]) {
      let g = { ...m.fresh(start), tech, flower: tech.length ? 4 : -1 };
      const once = pet(g);
      for (let i = 0; i < amount; i++) g = pet({ ...g, at: g.at + 1 });
      assert.equal(g.bond, once.bond);
      assert.equal(m.tier(g, "companion"), 1);
      assert.equal(g.happyUntil, g.at + 60000);
      const copy = JSON.parse(JSON.stringify(g));
      assert.equal(pet(copy).bond, g.bond);
      assert.equal(pet(m.reconstruct(copy)).bond, g.bond);
      for (let i = 0; i < 10; i++) g = pet({ ...g, at: g.at + 1800000 });
      assert.equal(g.bond, 3);
      assert.equal(m.advance(g, g.at + 86400000).bond, 3);
    }
  });
test("midnight does not erase a running cooldown, but later play resumes", () => {
  const g = pet(m.fresh(new Date(2026, 0, 1, 23, 59).getTime()));
  assert.equal(pet({ ...g, at: g.at + 120000 }).bond, 1);
  assert.equal(pet({ ...g, at: g.at + 1800000 }).bond, 2);
});
test("flower, research milestones, focus and ordinary play respect their budgets", () => {
  let g = {
    ...m.fresh(start),
    crystals: 9999,
    tech: all.slice(0, 9),
    job: { id: 9, end: start + 999 },
  };
  g = m.advance(g, start + 1000);
  assert.equal(g.bond, 1);
  for (let i = 0; i < 20; i++) g = m.act(g, { type: "plant" });
  assert.equal(g.bond, 2);
  for (const minutes of [1, 15, 25, 45]) {
    g = m.act(m.act(g, { type: "minutes", value: minutes }), { type: "timer" });
    g = m.advance(g, g.at + minutes * 60000);
  }
  assert.equal(g.bond, 4);
});
for (const accelerated of [false, true])
  test("daily growth simulation " + (accelerated ? "max bonuses" : "ordinary"), () => {
    let g = { ...m.fresh(start), tech: accelerated ? all : [], flower: accelerated ? 4 : -1 };
    const days = [];
    for (let day = 1; day <= 35; day++) {
      g = m.advance(g, start + (day - 1) * 86400000);
      for (let half = 0; half < 4; half++) {
        if (half < 3) g = pet(g);
        if (half < 2) g = m.act(g, { type: "timer" });
        for (let i = 0; i < 60; i++) g = m.advance(g, g.at + 30000);
      }
      assert(g.care.total <= 8.3);
      while (m.tier(g, "companion") > days.length + 1) days.push(day);
    }
    console.log("MK.II–VI", days);
    for (const [i, [a, b]] of [
      [1, 2],
      [3, 5],
      [7, 10],
      [14, 21],
      [28, 35],
    ].entries())
      assert(days[i] >= a && days[i] <= b);
  });

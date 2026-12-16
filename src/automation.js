function effective(g, seconds) {
  const half =
    balance.decayHours *
    3600 *
    (1 + modifiers(g.tech).offline / 100) *
    (g.tech.includes(4) ? 3 : 1);
  return seconds <= 3600 ? seconds : 3600 + half * Math.log1p((seconds - 3600) / half);
}
function advance(game, now) {
  if (now <= game.at) return game;
  let g = { ...game };
  const away = now - game.at >= 60000;
  const poll = Math.max(balance.autoSeconds * 1000, Math.ceil((now - game.at) / 22000));
  const elapsed = (ms) => (away ? effective(game, (ms - game.at) / 1000) : (ms - game.at) / 1000);
  while (g.at < now) {
    if (g.nextAuto <= g.at) {
      if (!away || (g.policy.night && g.tech.includes(80))) g = automate(g);
      g.nextAuto = g.at + poll;
    }
    const run =
      (g.queue.length || Object.values(g.policy).some(Boolean)) &&
      (!away || (g.policy.night && g.tech.includes(80)));
    const next = Math.min(
      now,
      ...[
        g.boostUntil,
        g.ampUntil,
        g.job?.end ?? 0,
        g.timer.end,
        run ? g.nextAuto : 0,
        g.policy.schedule
          ? g.at + 3600000 - ((g.at - new Date(g.at).getTimezoneOffset() * 60000) % 3600000)
          : 0,
      ].filter((t) => t > g.at),
    );
    g = produce(g, next, elapsed(next) - elapsed(g.at));
    if (g.timer.end && g.at >= g.timer.end) {
      g.crystals += Number(g.tech.includes(15)) + modifiers(g.tech).focus;
      if (g.timer.minutes >= 15) g = rewardCare(g, "focus");
      g.focusMinutes += g.timer.minutes;
      g.timer = { ...g.timer, done: g.timer.done + 1, end: 0, left: g.timer.minutes * 60 };
    }
    if (g.job && g.at >= g.job.end) g = complete(g, g.job.id);
  }
  if (!away) g = company(g, game.at);
  if (away) {
    g.lastAway = (now - game.at) / 1000;
    g.lastEffective = elapsed(now);
  }
  return g;
}
function complete(g, id) {
  if ((g.tech.length + 1) % 10 === 0) g = rewardCare(g, "study");
  return {
    ...g,
    tech: [...g.tech, id],
    job: null,
    queue: g.queue.filter((i) => i !== id),
    crystals: g.crystals + modifiers(g.tech).study,
  };
}
function shortest(g) {
  return techs
    .filter((t) => available(g, t.id) && t.cost <= g.data)
    .sort((a, b) => a.seconds - b.seconds || a.cost - b.cost)[0];
}
function automate(game) {
  let g = game;
  const m = modifiers(g.tech),
    p = g.policy;
  if (!g.job && m.queue) {
    const id = g.queue[0] ?? (p.research ? shortest(g)?.id : undefined);
    if (id !== undefined) g = act(g, { type: "research", id });
  }
  if ((m.upgrade && p.upgrade) || (m.helper && p.helper)) {
    const s = stats(g);
    const pick =
      p.helper && m.helper
        ? g.data >= s.dataCap * 0.9
          ? "storage"
          : s.input < s.price * s.rate * 1.3
            ? "core"
            : "processor"
        : g.priority;
    const key = Object.keys(units)
      .filter((k) => g[k] < maxLevel && cost(g, k) <= g.energy * (1 - g.reservePct / 100))
      .sort((a, b) => (a === pick ? -1 : b === pick ? 1 : cost(g, a) - cost(g, b)))[0];
    if (key) g = act(g, { type: "upgrade", key });
  }
  if (p.autoPulse && m.autoPulse) g = act(g, { type: "boost" });
  if (p.autoCraft && m.autoCraft && g.data > stats(g).dataCap * 0.5) g = act(g, { type: "craft" });
  return { ...g };
}
function reconstruct(g) {
  if (g.tech.length < balance.prestigeAt) return g;
  return {
    ...fresh(g.at),
    cycles: g.cycles + 1,
    permanent: g.permanent + balance.permanent + modifiers(g.tech).power / 100,
    timer: g.timer,
    focusMinutes: g.focusMinutes,
    flower: g.flower,
    blooms: g.blooms,
    bond: g.bond,
    care: g.care,
    happyUntil: g.happyUntil,
    skins: g.skins,
    collection: Object.fromEntries(
      devices.map((d) => [d, Math.max(g.collection[d] || 0, tier(g, d))]),
    ),
    rareCount: g.rareCount,
    received: g.received,
    crafted: g.crafted,
  };
}
function infiniteCost(g) {
  return Math.min(stats(g).dataCap, Math.round(100000 * (1 + g.infinite) ** 1.6));
}
function simulate(hours, minutes = 30, end = Date.now(), overflow = false) {
  const start = end - hours * 3600000;
  let g = { ...fresh(start), overflow },
    fullBefore = 0,
    starved = 0,
    full = 0,
    waiting = 0,
    finished = 0;
  for (let t = start; t < end;) {
    t = Math.min(end, t + minutes * 60000);
    g = advance(g, t);
    if (g.energy < 1) starved++;
    for (let n = 0; n < 5; n++) {
      const key = Object.keys(units)
        .filter((k) => g[k] < maxLevel)
        .sort((a, b) => cost(g, a) - cost(g, b))[0];
      if (!key || cost(g, key) > g.energy) break;
      g = act(g, { type: "upgrade", key });
    }
    if (!g.job) {
      const node = shortest(g);
      if (node) g = act(g, { type: "research", id: node.id });
      else if (g.tech.length < techs.length) waiting++;
    }
    if (g.tech.length === techs.length && !finished) finished = (t - start) / 3600000;
    g.policy = {
      ...g.policy,
      upgrade: g.tech.includes(77),
      research: g.tech.includes(76),
      night: g.tech.includes(80),
      balance: g.tech.includes(78),
    };
    if (g.data >= stats(g).dataCap) {
      full++;
      if (!finished) fullBefore++;
    }
  }
  return { game: g, starved, full, fullBefore, waiting, finished };
}

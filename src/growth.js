const devices = ["core", "processor", "storage", "research", "companion"],
  marks = ["I", "II", "III", "IV", "V", "VI"],
  steps = {
    core: [1, 3, 8, 20, 45, 80],
    processor: [1, 3, 8, 20, 45, 80],
    storage: [1, 3, 6, 20, 45, 80],
    research: [0, 2, 6, 25, 65, 110],
    companion: [0, 5, 20, 50, 120, 250],
  },
  progress = (a, i) => (i === "research" ? a.tech.length : i === "companion" ? a.bond : a[i]);
function tier(a, i) {
  return steps[i].filter((r) => progress(a, i) >= r).length;
}

const editions = ["Origin", "Refined", "Resonance", "Quantum", "Singularity", "Transcendence"];
const skinSource = {
  capacitor: "core",
  amplifier: "core",
  pulse: "core",
  mixer: "processor",
  monitor: "processor",
  clock: "companion",
  time: "companion",
  task: "companion",
  note: "companion",
  synth: "storage",
  sorter: "storage",
  recycler: "storage",
  mirror: "storage",
  signal: "research",
  launcher: "research",
  auto: "research",
  rebuild: "research",
};
function ownedTier(g, d) {
  d = skinSource[d] ?? d;
  return Math.max(g.collection[d] ?? 0, tier(g, d));
}
function look(g, d) {
  const max = ownedTier(g, d),
    choice = g.skins[d];
  return Number.isInteger(choice) && choice > 0 && choice <= max ? choice : max;
}

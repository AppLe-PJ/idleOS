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
function ownedTier(g, d) {
  return Math.max(g.collection[d] ?? 0, tier(g, d));
}
function look(g, d) {
  return Math.min(ownedTier(g, d), g.skins[d] || tier(g, d));
}

const devices = ["core", "processor", "storage", "research", "companion"],
  marks = ["I", "II", "III"],
  steps = {
    core: [1, 3, 8],
    processor: [1, 3, 8],
    storage: [1, 3, 6],
    research: [0, 2, 6],
    companion: [0, 5, 20],
  },
  progress = (a, i) => (i === "research" ? a.tech.length : i === "companion" ? a.bond : a[i]);
function tier(a, i) {
  return steps[i].filter((r) => progress(a, i) >= r).length;
}

// Run only in a clean checkout without src/. The original release remains immutable.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { strict as assert } from "node:assert";
import { parse } from "acorn";
import { analyze } from "eslint-scope";
import { format } from "prettier";
const raw = readFileSync("releases/IDLE.OS-V0.2.html", "utf8");
assert.equal(
  createHash("sha256").update(raw).digest("hex"),
  "3eea62bc936d6e4c5c1cfd284899cfc3f3628e956df91ea9509c50606c867bde",
);
const js = raw.split('<script type="module">')[1].split("</script>")[0];
const css = raw.split("<style>")[1].split("</style>")[0];
const sections = [
  ["vendor/react", 0],
  ["feedback", "const kd={master:"],
  ["vendor/tauri", "function I2("],
  ["window", "const Il=nx()"],
  ["engine", 'const Ae=[{name:"高效發電"'],
  ["save", ',Bd=["core"'],
  ["growth", 'const ys=["core"'],
  ["store", "var k=Ma();const We="],
  ["vendor/icons", "const Wp=(...a)"],
  ["tools", "function b3(a)"],
  ["devices", "const _3={capacitor:"],
  ["machines", "function N3({level:"],
  ["companion", "function hg(a)"],
  ["monitor", "const sd={cpu:null"],
  ["art", "function D3({level:"],
  ["cards", "const ni={...Nd"],
  ["discovery", "const rd=[[2,0]"],
  ["layout", "function Q3(a,i=[]"],
  ["vendor/grid", "function kn(a,i,r)"],
  ["board", "function l5({edit:"],
  ["flow", 'const ao=[["core"'],
  ["panels", "const Tp={...ds"],
  ["app", "function r5()"],
];
let cursor = -1;
const starts = sections.map(([name, marker]) => {
  const offset = marker === 0 ? 0 : js.indexOf(marker, cursor + 1);
  assert(offset > cursor, name);
  return (cursor = offset);
});
const parts = starts.map((begin, i) => js.slice(begin, starts[i + 1]));
assert.equal(
  raw
    .replace(js, "{{SCRIPT}}")
    .replace(css, "{{CSS}}")
    .replace("{{SCRIPT}}", () => parts.join(""))
    .replace("{{CSS}}", () => css),
  raw,
);
// Rename resolved module bindings only. Never change object keys, local variables or strings.
const names = {
  kd: "preferences",
  Ap: "configureAudio",
  Hp: "playCue",
  yn: "feedback",
  F2: "clicks",
  Il: "native",
  Bp: "displayWindow",
  fx: "watchWindow",
  Ae: "techs",
  eu: "routes",
  Nd: "units",
  Ld: "fresh",
  Me: "online",
  lo: "stage",
  uo: "stages",
  Yp: "cost",
  Gp: "maxLevel",
  dx: "offlineLimit",
  tn: "stats",
  Ay: "produce",
  Xp: "advance",
  Pi: "available",
  hx: "act",
  Hy: "fixture",
  He: "fmt",
  mx: "mmss",
  so: "seedCost",
  qd: "signalNames",
  Vp: "receive",
  Qp: "yieldPerCraft",
  os: "ampCost",
  Bd: "widgetIds",
  Yd: "defaults",
  Uy: "profile",
  Zp: "saveKey",
  yx: "loadSave",
  px: "migrate",
  gx: "persist",
  ys: "devices",
  ps: "marks",
  Gd: "steps",
  Kp: "progress",
  Ln: "tier",
  vs: "useApp",
  Fl: "saveNow",
  Un: "toast",
  pl: "modify",
  ii: "refreshGame",
  xx: "initApp",
  Ed: "settings",
  Je: "dispatch",
  cs: "preference",
  By: "preview",
  ro: "unlocked",
  oo: "saveTools",
  co: "boardChange",
  fo: "toggle",
  Kr: "developer",
  b3: "classify",
  x3: "inspect",
  S3: "ToolTile",
  w3: "Utilities",
  j3: "Modules",
  N3: "Reactor",
  M3: "Chip",
  hg: "mood",
  mg: "advice",
  E3: "reply",
  C3: "useMonitor",
  D3: "EngineArt",
  T3: "Sprout",
  A3: "Card",
  yg: "Upgrade",
  H3: "Producer",
  U3: "Storage",
  k3: "Companion",
  L3: "Study",
  q3: "Clock",
  Y3: "Tree",
  pg: "goals",
  V3: "Journal",
  Q3: "place",
  l5: "Board",
  a5: "routeFor",
  i5: "flow",
  u5: "Flow",
  s5: "Panels",
  r5: "App",
};
const ast = parse(js, {
  ecmaVersion: "latest",
  sourceType: "module",
  ranges: true,
});
const scope = analyze(ast, {
  ecmaVersion: 2024,
  sourceType: "module",
}).scopes.find((s) => s.type === "module");
const edits = new Map();
for (const [old, newName] of Object.entries(names)) {
  const binding = scope.set.get(old);
  assert(binding, old);
  for (const id of [
    ...binding.identifiers,
    ...binding.references.map((r) => r.identifier),
  ])
    edits.set(id.start, { end: id.end, newName });
}
for (const [start, { end, newName }] of [...edits].sort(([a], [b]) => b - a)) {
  const idx = starts.findLastIndex((n) => n <= start),
    base = starts[idx];
  parts[idx] =
    parts[idx].slice(0, start - base) + newName + parts[idx].slice(end - base);
}
parts[4] += ";";
parts[5] = "const " + parts[5].slice(1);
parse(parts.join("\n"), { ecmaVersion: "latest", sourceType: "module" });
const files = {};
for (const [i, [name]] of sections.entries()) {
  files[name + ".js"] = name.startsWith("vendor/")
    ? parts[i]
    : await format(parts[i], { parser: "babel", printWidth: 100 });
}
files["order.json"] = JSON.stringify(Object.keys(files), null, 2) + "\n";
files["style.css"] = await format(css, { parser: "css" });
files["shell.html"] = raw.replace(js, "{{SCRIPT}}").replace(css, "{{CSS}}");
mkdirSync("src");
mkdirSync("src/vendor");
for (const [name, data] of Object.entries(files))
  writeFileSync("src/" + name, data, { flag: "wx" });

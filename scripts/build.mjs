import { transformSync } from "esbuild";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { parse } from "acorn";
const read = (name) => readFileSync("src/" + name, "utf8");
const js = JSON.parse(read("order.json"))
  .map((name) =>
    name.endsWith(".jsx") || name.match(/\.tsx?$/)
      ? transformSync(read(name), {
          loader: name.match(/\.tsx?$/) ? "tsx" : "jsx",
          jsxFactory: "k.createElement",
          jsxFragment: "k.Fragment",
        }).code
      : read(name),
  )
  .join("\n");
parse(js, { ecmaVersion: "latest", sourceType: "module" });
const styles = [
  "style.css",
  "evolution.css",
  "geometry.css",
  "living/living.css",
  "full/surfaces.css",
  "desktop/desktop.css",
]
  .map(read)
  .join("\n");
const html = read("shell.html")
  .replace("{{SCRIPT}}", () => js.replace(/<\/script/gi, "<\\/script"))
  .replace("{{CSS}}", () => styles);
mkdirSync("dist", { recursive: true });
writeFileSync("dist/IDLE.OS.html", html);
// The art-only entry renders in memory, with no native or persistent save calls.
if (!html.includes("const artOnly = false;")) throw Error("Missing art entry");
writeFileSync(
  "dist/IDLE.OS-Art.html",
  html
    .replace("<title>IDLE.OS</title>", "<title>IDLE.OS · 美術檢閱</title>")
    .replace("const artOnly = false;", "const artOnly = true;"),
);
// Desktop uses separate same-origin assets to keep executable inline scripts out of the CSP.
mkdirSync("dist/desktop", { recursive: true });
writeFileSync(
  "dist/desktop/index.html",
  read("shell.html")
    .replace("{{SCRIPT}}", "")
    .replace('<script type="module">', '<script type="module" src="./app.js">')
    .replace("<style>{{CSS}}</style>", '<link rel="stylesheet" href="./app.css">'),
);
writeFileSync("dist/desktop/app.js", js);
writeFileSync("dist/desktop/app.css", styles);

// Isolated browser prototype. Deliberately omit the save, window and native modules.
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { transformSync } from "esbuild";
import { parse } from "acorn";
const read = (file) => readFileSync("src/" + file, "utf8");
const sources = [
  "vendor/react.js",
  "feedback.js",
  "balance.js",
  "engine.js",
  "research.js",
  "automation.js",
  "growth.js",
  "store.js",
  "vendor/icons.js",
  "chassis.jsx",
  "companion.js",
  "art.js",
  "vendor/grid.js",
  "living/widgets.jsx",
  "living/stage.jsx",
];
const script = sources
  .map((file) =>
    file.endsWith(".jsx")
      ? transformSync(read(file), {
          loader: "jsx",
          jsxFactory: "k.createElement",
          jsxFragment: "k.Fragment",
        }).code
      : read(file),
  )
  .join("\n");
parse(script, { ecmaVersion: "latest", sourceType: "module" });
const styles = ["style.css", "evolution.css", "living/living.css"].map(read).join("\n");
const html = read("shell.html")
  .replace("<title>IDLE.OS</title>", "<title>IDLE.OS · Living Widgets 0.3.2</title>")
  .replace("{{SCRIPT}}", () => script.replace(/<\/script/gi, "<\\/script"))
  .replace("{{CSS}}", () => styles);
mkdirSync("dist", { recursive: true });
writeFileSync("dist/IDLE.OS-V0.3.2-Preview.html", html);

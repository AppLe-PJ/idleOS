import {transformSync} from "esbuild";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { parse } from "acorn";
const read = (name) => readFileSync("src/" + name, "utf8");
const js = JSON.parse(read("order.json")).map(name => name.endsWith(".jsx") ? transformSync(read(name), {loader:"jsx",jsxFactory:"k.createElement",jsxFragment:"k.Fragment"}).code : read(name)).join("\n");
parse(js, { ecmaVersion: "latest", sourceType: "module" });
const html = read("shell.html")
  .replace("{{SCRIPT}}", () => js.replace(/<\/script/gi, "<\\/script"))
  .replace("{{CSS}}", () => read("style.css")+read("evolution.css"));
mkdirSync("dist", { recursive: true });
writeFileSync("dist/IDLE.OS.html", html);

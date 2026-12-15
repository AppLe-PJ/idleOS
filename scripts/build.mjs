import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { parse } from "acorn";
const read = (name) => readFileSync("src/" + name, "utf8");
const js = JSON.parse(read("order.json")).map(read).join("\n");
parse(js, { ecmaVersion: "latest", sourceType: "module" });
const html = read("shell.html")
  .replace("{{SCRIPT}}", () => js.replace(/<\/script/gi, "<\\/script"))
  .replace("{{CSS}}", () => read("style.css"));
mkdirSync("dist", { recursive: true });
writeFileSync("dist/IDLE.OS.html", html);

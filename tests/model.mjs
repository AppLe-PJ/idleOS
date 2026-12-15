import { readFileSync } from "node:fs";
const source = [
  "balance",
  "engine",
  "research",
  "automation",
  "growth",
  "companion",
  "feedback",
  "save",
]
  .map((f) => readFileSync("src/" + f + ".js", "utf8"))
  .join("\n");
export const model = await import(
  "data:text/javascript;base64," +
    Buffer.from(
      source +
        "\nexport {fresh,act,advance,automate,available,techs,branches,cost,stats,modifiers,simulate,reconstruct,tier,migrate,receive,reply,effective}",
    ).toString("base64")
);

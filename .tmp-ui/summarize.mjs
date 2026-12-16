import fs from "node:fs";

const files = fs.readdirSync(new URL("./screens/", import.meta.url)).filter((f) => f.endsWith(".html"));
for (const file of files) {
  const html = fs.readFileSync(new URL(`./screens/${file}`, import.meta.url), "utf8");
  const text = html
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, "\n")
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/\n+/g, "\n")
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 1 && l.length < 140);
  console.log("\n========", file, "========");
  console.log(text.slice(0, 80).join("\n"));
}

const css = fs.readFileSync(new URL("./screens/01.html", import.meta.url), "utf8");
const vars = [...css.matchAll(/--[a-zA-Z0-9_-]+\s*:\s*[^;]+/g)].slice(0, 60);
console.log("\n======== CSS VARS ========");
vars.forEach((v) => console.log(v[0].slice(0, 160)));
const fonts = [...css.matchAll(/font-family:[^;}]+/g)].slice(0, 8);
console.log("FONTS", fonts.map((f) => f[0].slice(0, 120)));

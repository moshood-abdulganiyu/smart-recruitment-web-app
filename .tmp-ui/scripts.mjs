import fs from "node:fs";
const c = fs.readFileSync(new URL("./ui.html", import.meta.url), "utf8");
const types = [...c.matchAll(/<script([^>]*)>/g)].map((m) => m[1].slice(0, 180));
console.log("scripts", types.length);
types.forEach((t, i) => console.log(i, t));
const ids = [
  "a74c4335-0c94-4401-8b81-036e52242570",
  "336772e5-9eb8-4c58-923c-0d854f42c03b",
];
for (const id of ids) {
  const i = c.indexOf(id);
  console.log("\nID", id, "count", c.split(id).length - 1, "first", i);
  if (i > 0) console.log(c.slice(Math.max(0, i - 120), i + 80));
}

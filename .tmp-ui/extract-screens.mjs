import fs from "node:fs";

const c = fs.readFileSync(new URL("./ui.html", import.meta.url), "utf8");
const start = c.indexOf("<!DOCTYPE html>\\n<html lang");
const end = c.indexOf("</body>\\n</html>", start);
console.log("start", start, "end", end, "len", end - start);
let slice = c.slice(start, end + "</body>\\n</html>".length);
slice = slice
  .replace(/\\n/g, "\n")
  .replace(/\\"/g, '"')
  .replace(/\\u([0-9a-fA-F]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
  .replace(/\\\\/g, "\\");
fs.writeFileSync(new URL("./board.html", import.meta.url), slice);
const titles = [...slice.matchAll(/<h2>([^<]+)<\/h2>/g)].map((m) => m[1]);
const iframes = [...slice.matchAll(/title="([^"]+)"[^>]*about:blank#([a-f0-9-]+)/g)];
console.log("---TITLES---");
titles.forEach((t, i) => console.log(`${i + 1}. ${t}`));
console.log("iframes", iframes.length);

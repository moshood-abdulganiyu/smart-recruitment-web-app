import fs from "node:fs";

const file = process.argv[2] || "01.html";
const c = fs.readFileSync(new URL(`./screens/${file}`, import.meta.url), "utf8");
const marker = "<x-dc>\\n";
const start = c.indexOf(marker);
if (start < 0) {
  console.log("no x-dc", c.includes("x-dc"));
  process.exit(1);
}
let slice = c.slice(start, c.indexOf("</script>", start));
slice = slice
  .replace(/\\n/g, "\n")
  .replace(/\\"/g, '"')
  .replace(/\\u([0-9a-fA-F]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
  .replace(/\\\\/g, "\\");
const dcStart = slice.indexOf("<x-dc>");
const dcEnd = slice.lastIndexOf("</x-dc>");
const dc = slice.slice(dcStart, dcEnd + "</x-dc>".length);
const out = new URL(`./plain/${file.replace(".html", "")}.xdc.html`, import.meta.url);
fs.writeFileSync(out, dc);
console.log(file, "xdc bytes", dc.length);
const text = dc
  .replace(/<style[\s\S]*?<\/style>/gi, " ")
  .replace(/<[^>]+>/g, "\n")
  .split("\n")
  .map((l) => l.trim())
  .filter((l) => l && l.length < 180);
console.log(text.slice(0, 90).join("\n"));

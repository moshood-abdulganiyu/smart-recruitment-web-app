import fs from "node:fs";
import zlib from "node:zlib";

function decode(data) {
  const raw = Buffer.from(data, "base64");
  for (const fn of [
    () => zlib.gunzipSync(raw),
    () => zlib.inflateSync(raw),
    () => zlib.inflateRawSync(raw),
    () => zlib.brotliDecompressSync(raw),
  ]) {
    try {
      return fn().toString("utf8");
    } catch {
      /* next */
    }
  }
  return raw.toString("utf8");
}

const file = process.argv[2] || "01.html";
const c = fs.readFileSync(new URL(`./screens/${file}`, import.meta.url), "utf8");
const tag = '<script type="__bundler/manifest">';
const start = c.indexOf(tag) + tag.length;
const end = c.indexOf("</script>", start);
const json = JSON.parse(c.slice(start, end));
let i = 0;
for (const [id, entry] of Object.entries(json)) {
  if (!String(entry.mime).includes("javascript")) continue;
  const src = entry.compressed ? decode(entry.data) : Buffer.from(entry.data, "base64").toString("utf8");
  const out = new URL(`./plain/${file.replace(".html", "")}-js${i}.js`, import.meta.url);
  fs.writeFileSync(out, src);
  console.log(file, i, id, src.length);
  i++;
}

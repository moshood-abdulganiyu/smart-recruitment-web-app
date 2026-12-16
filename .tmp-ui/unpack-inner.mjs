import fs from "node:fs";
import zlib from "node:zlib";
import path from "node:path";

function decode(data) {
  const raw = Buffer.from(data, "base64");
  for (const fn of [
    () => zlib.gunzipSync(raw),
    () => zlib.inflateSync(raw),
    () => zlib.inflateRawSync(raw),
    () => zlib.brotliDecompressSync(raw),
  ]) {
    try {
      return fn();
    } catch {
      /* next */
    }
  }
  return raw;
}

const dir = new URL("./screens/", import.meta.url);
const out = new URL("./plain/", import.meta.url);
fs.mkdirSync(out, { recursive: true });

for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(".html"))) {
  const c = fs.readFileSync(new URL(file, dir), "utf8");
  const tag = '<script type="__bundler/manifest">';
  const start = c.indexOf(tag);
  if (start < 0) {
    console.log(file, "no manifest");
    continue;
  }
  const jsonStart = start + tag.length;
  const jsonEnd = c.indexOf("</script>", jsonStart);
  const json = JSON.parse(c.slice(jsonStart, jsonEnd));
  const ids = Object.keys(json);
  console.log(file, "assets", ids.length, Object.values(json).map((e) => e.mime).slice(0, 6).join(","));
  let n = 0;
  for (const [id, entry] of Object.entries(json)) {
    if (entry.mime !== "text/html" && !String(entry.mime).includes("html")) continue;
    const buf = entry.compressed ? decode(entry.data) : Buffer.from(entry.data, "base64");
    const html = buf.toString("utf8");
    const name = `${file.replace(".html", "")}-${n}.html`;
    fs.writeFileSync(new URL(name, out), html);
    n++;
    const text = html
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<[^>]+>/g, "\n")
      .replace(/&[a-z]+;/g, " ")
      .split("\n")
      .map((l) => l.trim())
      .filter((l) => l.length > 1 && l.length < 160);
    console.log("---", name, "text lines", text.length);
    console.log(text.slice(0, 50).join(" | "));
  }
}

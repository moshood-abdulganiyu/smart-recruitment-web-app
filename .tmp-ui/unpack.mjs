import fs from "node:fs";
import zlib from "node:zlib";

const c = fs.readFileSync(new URL("./ui.html", import.meta.url), "utf8");
const tag = '<script type="__bundler/manifest">';
const start = c.indexOf(tag) + tag.length;
const end = c.indexOf("</script>", start);
const json = JSON.parse(c.slice(start, end));
const outDir = new URL("./screens/", import.meta.url);
fs.mkdirSync(outDir, { recursive: true });

const orderTag = '<script type="__bundler/page_order">';
const os = c.indexOf(orderTag) + orderTag.length;
const oe = c.indexOf("</script>", os);
const order = JSON.parse(c.slice(os, oe));

function decode(entry) {
  const raw = Buffer.from(entry.data, "base64");
  const attempts = [
    () => zlib.gunzipSync(raw),
    () => zlib.inflateSync(raw),
    () => zlib.inflateRawSync(raw),
    () => zlib.brotliDecompressSync(raw),
    () => raw,
  ];
  for (const fn of attempts) {
    try {
      return fn();
    } catch {
      /* next */
    }
  }
  throw new Error("decode failed");
}

const index = [];
order.forEach((id, i) => {
  const entry = json[id];
  const buf = decode(entry);
  const html = buf.toString("utf8");
  const title =
    html.match(/<title>([^<]*)<\/title>/)?.[1] ||
    `screen-${i + 1}`;
  const file = `${String(i + 1).padStart(2, "0")}.html`;
  fs.writeFileSync(new URL(file, outDir), html);
  index.push({ i: i + 1, id, bytes: html.length, title: title.slice(0, 120), file });
});
console.log(JSON.stringify(index, null, 2));

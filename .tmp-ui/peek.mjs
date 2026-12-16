import fs from "node:fs";
const c = fs.readFileSync(new URL("./ui.html", import.meta.url), "utf8");
const start = c.indexOf("<!DOCTYPE html>\\n<html lang");
console.log(c.slice(start - 400, start + 200));
console.log("---TAIL SEARCH---");
const needle = "Job seeker: check before you send";
const i = c.indexOf(needle);
console.log("needle", i);
console.log(c.slice(i, i + 2500));

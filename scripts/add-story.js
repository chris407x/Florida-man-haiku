"use strict";

const fs = require("fs");
const path = require("path");
const https = require("https");
const http = require("http");
const Catalog = require("../js/catalog.js");
const { validate } = require("./validate-data.js");

function usage() {
  console.error("Usage: node scripts/add-story.js --month-day MM-DD --title \"...\" --lines \"five|seven|five\" --headline \"...\" --outlet \"...\" --published YYYY-MM-DD --url https://... [--quality newsroom] [--note \"...\"] [--check-url]");
  process.exit(1);
}

function args(argv) {
  const out = { notes: [], "check-url": false };
  for (let i = 2; i < argv.length; i++) {
    const key = argv[i];
    if (!key.startsWith("--")) usage();
    const name = key.slice(2);
    if (name === "check-url") {
      out["check-url"] = true;
      continue;
    }
    const value = argv[i + 1];
    if (value == null || value.startsWith("--")) usage();
    i += 1;
    if (name === "note") out.notes.push(value);
    else out[name] = value;
  }
  return out;
}

function checkUrl(url) {
  return new Promise(function (resolve, reject) {
    const lib = url.startsWith("https:") ? https : http;
    const req = lib.request(url, { method: "GET", timeout: 20000, headers: { "User-Agent": "FloridaManHaiku/1.0" } }, function (res) {
      res.resume();
      const code = res.statusCode || 0;
      if (code >= 200 && code < 400) resolve(code);
      else reject(new Error("HTTP " + code + " for " + url));
    });
    req.on("error", reject);
    req.on("timeout", function () { req.destroy(new Error("timeout")); });
    req.end();
  });
}

async function main() {
  const flags = args(process.argv);
  if (!flags["month-day"] || !flags.title || !flags.lines || !flags.headline || !flags.outlet || !flags.published || !flags.url) usage();
  const lines = flags.lines.split("|").map(function (line) { return line.trim(); });
  const story = {
    id: Catalog.slugId(flags["month-day"], flags.headline),
    monthDay: flags["month-day"],
    title: flags.title,
    lines: lines,
    headline: flags.headline,
    outlet: flags.outlet,
    published: flags.published,
    url: flags.url
  };
  if (flags.quality) story.quality = flags.quality;
  if (flags.notes.length) story.notes = flags.notes;
  if (flags["check-url"]) {
    const code = await checkUrl(story.url);
    console.log("URL " + code + " " + story.url);
  }

  const file = path.join(__dirname, "..", "data", "stories.json");
  const data = JSON.parse(fs.readFileSync(file, "utf8"));
  data.stories.push(story);
  data.stories.sort(function (a, b) {
    return a.monthDay.localeCompare(b.monthDay) || a.id.localeCompare(b.id);
  });
  const errors = validate(data);
  if (errors.length) {
    console.error("Refusing to write. The file would be invalid:");
    errors.slice(0, 20).forEach(function (error) { console.error(" - " + error); });
    process.exit(1);
  }
  fs.writeFileSync(file, JSON.stringify(data, null, 2) + "\n");
  console.log("Added " + story.id);
}

main().catch(function (error) {
  console.error(error.message);
  process.exit(1);
});

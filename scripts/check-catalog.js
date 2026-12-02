"use strict";

const fs = require("fs");
const path = require("path");
const Catalog = require("../js/catalog.js");
const Rhyme = require("./rhyme.js");
const { validate } = require("./validate-data.js");

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function main() {
  const file = path.join(__dirname, "..", "data", "stories.json");
  const data = JSON.parse(fs.readFileSync(file, "utf8"));
  const errors = validate(data);
  assert(errors.length === 0, "validator failed: " + errors.slice(0, 5).join("; "));
  assert(Catalog.allMonthDays().length === 366, "calendar should include leap day");
  assert(Catalog.isValidMonthDay("02-29"), "Feb 29 is a real key");
  assert(!Catalog.isValidMonthDay("02-30"), "Feb 30 is not a day");
  assert(!Catalog.isValidMonthDay("04-31"), "April 31 is not a day");
  assert(Catalog.readRoute("?date=03-14", "") === "03-14", "query date");
  assert(Catalog.readRoute("", "#03-14") === "03-14", "hash date");
  assert(Catalog.readRoute("?date=13-40", "#07-04") === "07-04", "bad query falls through to hash");
  assert(Catalog.shareQuery("03-14") === "?date=03-14", "share query");
  assert(Catalog.shiftMonthDay("12-31", 1) === "01-01", "December wraps to January");
  assert(Catalog.shiftMonthDay("01-01", -1) === "12-31", "January wraps to December");
  assert(Catalog.shiftMonthDay("02-28", 1) === "02-29", "leap day is in the sequence");
  assert(Catalog.shiftMonthDay("02-29", 1) === "03-01", "leap day steps to March");
  assert(Catalog.lineSyllables("He brought the bag in") === 5, "five-syllable fixture");
  assert(Catalog.lineSyllables("and asked them to check the batch") === 7, "seven-syllable fixture");
  assert(Rhyme.rhymeKey("night") === Rhyme.rhymeKey("light"), "night rhymes with light");
  assert(Rhyme.rhymeKey("night") !== Rhyme.rhymeKey("late"), "night does not rhyme with late");
  const sample = [
    "A clerk at the window grew bored",
    "When a live one came in and he roared",
    "It flew through midair",
    "Past the heat and the glare",
    "He totaled the sale and ignored"
  ];
  assert(Rhyme.limerickIssues(sample, Catalog).length === 0, "sample limerick should pass: " + Rhyme.limerickIssues(sample, Catalog).join("; "));
  assert(data.stories.every(function (story) { return story.lines.length === 5; }), "every verse has five lines");

  const grouped = Catalog.groupByDay(data.stories);
  Catalog.allMonthDays().forEach(function (day) {
    assert(grouped[day] && grouped[day].length >= 1, "group missing " + day);
  });
  const hit = Catalog.searchStories(data.stories, "alligator");
  assert(hit.length > 0, "search should find an alligator story");
  const accent = Catalog.searchStories(data.stories, "café");
  assert(Array.isArray(accent), "search returns a list");
  const local = Catalog.localMonthDay(new Date(2024, 1, 29));
  assert(local === "02-29", "local leap day key");
  console.log("OK: catalog checks passed (" + data.stories.length + " stories)");
}

try {
  main();
} catch (error) {
  console.error(error.message);
  process.exit(1);
}

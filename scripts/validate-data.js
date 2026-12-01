"use strict";

const fs = require("fs");
const path = require("path");
const Catalog = require("../js/catalog.js");

const URL_RE = /^https?:\/\/[^\s]+$/i;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const HAIKU = [5, 7, 5];

function loadJson(file) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (error) {
    throw new Error("Could not read " + file + ": " + error.message);
  }
}

function validate(data) {
  const errors = [];
  if (!Catalog.isPlainObject(data)) {
    errors.push("stories file must be an object");
    return errors;
  }
  if (data.version !== Catalog.SCHEMA_VERSION) {
    errors.push("version must be " + JSON.stringify(Catalog.SCHEMA_VERSION));
  }
  if (!Array.isArray(data.stories)) {
    errors.push("stories must be an array");
    return errors;
  }

  const seenIds = new Set();
  const seenUrls = new Set();
  const covered = new Set();
  data.stories.forEach(function (story, index) {
    const where = "stories[" + index + "]";
    if (!Catalog.isPlainObject(story)) {
      errors.push(where + " must be an object");
      return;
    }
    if (typeof story.id !== "string" || !story.id.trim()) {
      errors.push(where + " id is required");
    } else if (seenIds.has(story.id)) {
      errors.push("duplicate id " + story.id);
    } else {
      seenIds.add(story.id);
    }
    if (!Catalog.isValidMonthDay(story.monthDay)) {
      errors.push(where + " monthDay must be a real MM-DD, including 02-29");
    } else {
      covered.add(story.monthDay);
    }
    ["title", "headline", "outlet"].forEach(function (field) {
      if (typeof story[field] !== "string" || !story[field].trim()) {
        errors.push(where + " " + field + " is required");
      }
    });
    if (!Array.isArray(story.lines) || story.lines.length !== 3) {
      errors.push(where + " lines must be three strings");
    } else {
      story.lines.forEach(function (line, lineIndex) {
        if (typeof line !== "string" || !line.trim()) {
          errors.push(where + " lines[" + lineIndex + "] is required");
          return;
        }
        const count = Catalog.lineSyllables(line);
        if (count !== HAIKU[lineIndex]) {
          errors.push(where + " lines[" + lineIndex + "] has " + count + " syllables, expected " + HAIKU[lineIndex] + ": " + JSON.stringify(line));
        }
        const fillers = Catalog.fillerHits(line);
        if (fillers.length) {
          errors.push(where + " lines[" + lineIndex + "] uses filler " + fillers.join(", ") + ": " + JSON.stringify(line));
        }
      });
      const repeated = Catalog.repeatedContentWord(story.lines);
      if (repeated) {
        errors.push(where + " repeats " + JSON.stringify(repeated) + " in the verse");
      }
    }
    if (typeof story.title === "string") {
      const titleFillers = Catalog.fillerHits(story.title);
      if (titleFillers.length) {
        errors.push(where + " title uses filler " + titleFillers.join(", "));
      }
    }
    if (typeof story.published !== "string" || !DATE_RE.test(story.published)) {
      errors.push(where + " published must be YYYY-MM-DD");
    } else if (story.monthDay && story.published.slice(5) !== story.monthDay) {
      errors.push(where + " published month and day must match monthDay");
    }
    if (typeof story.url !== "string" || !URL_RE.test(story.url)) {
      errors.push(where + " url must be an http(s) link");
    } else if (seenUrls.has(story.url)) {
      errors.push("duplicate url " + story.url);
    } else {
      seenUrls.add(story.url);
    }
    if (story.notes !== undefined) {
      if (!Array.isArray(story.notes)) errors.push(where + " notes must be a list when present");
      else story.notes.forEach(function (note, noteIndex) {
        if (typeof note !== "string" || !note.trim()) errors.push(where + " notes[" + noteIndex + "] must be text");
      });
    }
    if (story.quality !== undefined && (typeof story.quality !== "string" || !story.quality.trim())) {
      errors.push(where + " quality must be text when present");
    }
  });

  Catalog.allMonthDays().forEach(function (day) {
    if (!covered.has(day)) errors.push("missing a story for " + day);
  });
  return errors;
}

function main() {
  const file = process.argv[2] || path.join(__dirname, "..", "data", "stories.json");
  let data;
  try {
    data = loadJson(file);
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
  const errors = validate(data);
  if (errors.length) {
    console.error("Invalid haiku data (" + errors.length + ")");
    errors.slice(0, 80).forEach(function (error) { console.error(" - " + error); });
    if (errors.length > 80) console.error(" - … " + (errors.length - 80) + " more");
    process.exit(1);
  }
  const byQuality = {};
  data.stories.forEach(function (story) {
    const key = story.quality || "unspecified";
    byQuality[key] = (byQuality[key] || 0) + 1;
  });
  const days = new Set(data.stories.map(function (story) { return story.monthDay; }));
  console.log("OK: " + data.stories.length + " stories, " + days.size + " days, version " + data.version);
  console.log("Sources: " + Object.keys(byQuality).sort().map(function (key) {
    return byQuality[key] + " " + key;
  }).join(", "));
}

module.exports = { validate };

if (require.main === module) main();

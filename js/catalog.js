"use strict";

(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.Catalog = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  var SCHEMA_VERSION = "2";
  var MONTHS = [0, 31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  var MONTH_NAMES = ["", "January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  var EXCEPTIONS = {
    a: 1, an: 1, the: 1, of: 1, to: 1, and: 1, or: 1, in: 1, on: 1, for: 1, with: 1,
    his: 1, her: 1, its: 1, their: 1, from: 1, at: 1, by: 1, as: 1, is: 1, was: 1,
    were: 1, be: 1, been: 1, it: 1, he: 1, she: 1, they: 1, them: 1, we: 1, you: 1,
    my: 1, our: 1, not: 1, but: 1, out: 1, up: 1, off: 1, so: 1, if: 1, no: 1, nor: 1,
    all: 1, man: 1, men: 1, day: 1, days: 1, new: 1, old: 1, own: 1, one: 1, two: 1,
    three: 1, four: 1, five: 1, six: 1, eight: 1, nine: 1, ten: 1, says: 1, said: 1,
    say: 1, home: 1, house: 1, car: 1, cars: 1, beer: 1, drunk: 1, store: 1, gun: 1,
    guns: 1, jail: 1, cop: 1, cops: 1, road: 1, street: 1, night: 1, year: 1, years: 1,
    just: 1, still: 1, back: 1, down: 1, then: 1, than: 1, that: 1, this: 1, there: 1,
    here: 1, when: 1, where: 1, what: 1, who: 1, why: 1, how: 1, some: 1, more: 1,
    most: 1, such: 1, both: 1, each: 1, few: 1, real: 1, bag: 1, lab: 1, bath: 1,
    batch: 1, meth: 1, asked: 1, soaked: 1, called: 1, crime: 1, pete: 1, st: 1,
    charged: 1, stole: 1, found: 1, finds: 1, find: 1, came: 1, comes: 1, left: 1,
    took: 1, made: 1, gave: 1, got: 1, get: 1, gets: 1, put: 1, ran: 1, run: 1,
    won: 1, win: 1, wins: 1, lost: 1, hit: 1, hits: 1, bit: 1, ate: 1, eat: 1,
    eats: 1, saw: 1, see: 1, told: 1, tried: 1, tries: 1, caught: 1, kept: 1,
    hold: 1, held: 1, drove: 1, drive: 1, broke: 1, break: 1, pay: 1, paid: 1,
    buy: 1, bought: 1, sold: 1, sell: 1, face: 1, hand: 1, hands: 1, foot: 1,
    feet: 1, head: 1, leg: 1, legs: 1, arm: 1, arms: 1, eye: 1, eyes: 1, dog: 1,
    dogs: 1, cat: 1, cats: 1, pig: 1, cow: 1, bee: 1, bat: 1, rat: 1, bird: 1,
    fish: 1, pond: 1, pool: 1, lake: 1, park: 1, door: 1, doors: 1, wall: 1,
    floor: 1, roof: 1, yard: 1, lawn: 1, tree: 1, trees: 1, palm: 1, sun: 1,
    rain: 1, wind: 1, boat: 1, plane: 1, train: 1, truck: 1, bus: 1, bike: 1,
    cart: 1, golf: 1, bar: 1, pub: 1, pie: 1, cake: 1, egg: 1, eggs: 1, tea: 1,
    ice: 1, hot: 1, cold: 1, big: 1, fat: 1, thin: 1, tall: 1, long: 1, high: 1,
    low: 1, fast: 1, slow: 1, wild: 1, odd: 1, weird: 1, wrong: 1, right: 1,
    true: 1, fake: 1, free: 1, full: 1, half: 1, next: 1, last: 1, first: 1,
    once: 1, twice: 1, again: 2, after: 2, before: 2, over: 2, under: 2, into: 2,
    about: 2, around: 2, across: 2, without: 2, inside: 2, outside: 2, because: 2,
    another: 3, someone: 2, something: 2, police: 2, woman: 2, people: 2, person: 2,
    florida: 3, alligator: 4, alligators: 4, deputies: 3, sheriff: 2, officer: 3,
    officers: 3, neighbor: 2, neighbors: 2, water: 2, squirting: 2, squirted: 2,
    orange: 2, hundreds: 2, lottery: 3, python: 2, everglades: 3, overnight: 3,
    publix: 2, probation: 3, smuggling: 2, penitentiary: 5, shoplifting: 3,
    naked: 2, authenticity: 5, arrested: 3, accused: 2, allegedly: 4, during: 2,
    video: 3, camera: 3, restaurant: 3, employee: 3, employees: 3, customer: 3,
    manager: 3, girlfriend: 2, boyfriend: 2, family: 3, mother: 2, father: 2,
    animal: 3, animals: 3, wildlife: 2, officials: 3, authorities: 4, investigating: 5,
    burglary: 3, stolen: 2, stealing: 2, attempted: 3, attempting: 3, business: 2,
    walmart: 2, mcdonald: 3, burger: 2, pizza: 2, toilet: 2, scooter: 2, iguana: 3,
    iguanas: 3, barbecue: 3, grasshopper: 3, grasshoppers: 3, aquarium: 4,
    pickleball: 3, hurricane: 3, reunited: 3, impersonating: 5, security: 3,
    concert: 2, medicaid: 3, epcot: 2, target: 2, viral: 2, million: 2, ticket: 2,
    scratch: 1, prize: 1, beard: 1, drawn: 1, station: 2, suspect: 2, haul: 1,
    freshman: 2, sixteen: 2, waiting: 2, shift: 1, front: 1, keeping: 2, taylor: 2,
    swift: 1, guard: 1, dispute: 2, cooker: 2, owner: 2, charged: 1, fraud: 1,
    minot: 2, plastic: 2, pistol: 2, bright: 1, crime: 1, pete: 1, soaked: 1,
    asked: 1, meth: 1, real: 1, lab: 1, bag: 1, brought: 1, check: 1, batch: 1,
    being: 2, going: 2, doing: 2, having: 2, getting: 2, running: 2, coming: 2,
    taking: 2, making: 2, trying: 2, driving: 2, riding: 2, hiding: 2, using: 2,
    living: 2, giving: 2, moving: 2, opening: 3, following: 3, according: 3,
    everything: 3, everyone: 3, idea: 3, area: 3, radio: 2, story: 2, stories: 2,
    county: 2, beach: 1, river: 2, money: 2, funny: 2, really: 2, only: 2, other: 2,
    every: 2, never: 2, always: 2, almost: 2, already: 3, enough: 2, against: 2,
    between: 2, through: 1, while: 1, their: 1, there: 1, these: 1, those: 1,
    been: 1, have: 1, has: 1, had: 1, did: 1, does: 1, done: 1, can: 1, cant: 1,
    will: 1, would: 1, could: 1, should: 1, may: 1, might: 1, must: 1, shall: 1,
    very: 2, many: 2, any: 2, much: 1, even: 2, also: 2, still: 1, just: 1,
    deputy: 3, trooper: 2, troopers: 2, bodycam: 2, onesie: 3, dalmatian: 3,
    lawnmower: 3, dumpster: 2, costume: 2, taser: 2, chase: 1, window: 2,
    intoxicated: 5, sentence: 2, sentenced: 2, convicted: 3, guilty: 2, prison: 2,
    charges: 2, charge: 1, facing: 2, faces: 2, arrest: 2, report: 2, reported: 3,
    according: 3, affidavit: 3, deputies: 3, alligator: 4, gator: 2, gators: 2,
    woman: 2, women: 2, florida: 3, orlando: 3, tampa: 2, miami: 3, jacksonville: 4,
    st: 1, petersburg: 3, walmart: 2, publix: 2, dunkin: 2, starbucks: 2, wendy: 2,
    popeyes: 2, subway: 2, costco: 2, depot: 2, eleven: 3, seven: 2, kfc: 1,
    ihop: 2, taco: 2, bell: 1, king: 1, house: 1, waffle: 2, naked: 2, meth: 1,
    flakka: 2, beer: 1, drunk: 1, dui: 3, scooter: 2, mower: 2, cart: 1, golf: 1,
    toilet: 2, clown: 1, santa: 2, shark: 1, sharks: 1, dolphin: 2, turtle: 2,
    turtles: 2, chicken: 2, monkey: 2, peacock: 2, kangaroo: 3, otter: 2, lobster: 2,
    bacon: 2, moonshine: 2, underwear: 3, trash: 1, hamster: 2, drone: 1, ambulance: 3,
    zombie: 2, zombies: 2, deodorant: 4, alpaca: 3, alpacas: 3, poodle: 2, syringe: 2,
    syringes: 3, canal: 2, birthday: 2, skydiving: 3, fireworks: 3, firework: 3,
    christmas: 2, halloween: 3, costume: 2, prosthetic: 3, dentures: 2, toupee: 2,
    superglue: 3, pepper: 2, spray: 1, bit: 1, bite: 1, bites: 1, bitten: 2,
    swallowed: 2, stuck: 1, giant: 2, orange: 2, hundreds: 2, grasshoppers: 3,
    penitentiary: 5, goods: 1, sale: 1, lands: 1, him: 1, her: 1, them: 1,
    squirting: 2, neighbor: 2, water: 2, gun: 1, arrested: 3, woman: 2, st: 1,
    pete: 1, after: 2, with: 1, from: 1, into: 2, over: 2, under: 2, about: 2,
    being: 2, getting: 2, going: 2, doing: 2, having: 2, making: 2, taking: 2,
    trying: 2, driving: 2, riding: 2, hiding: 2, using: 2, living: 2, giving: 2,
    moving: 2, running: 2, coming: 2, opening: 3, following: 3, everything: 3,
    anything: 3, nothing: 2, something: 2, someone: 2, anyone: 3, everyone: 3,
    idea: 3, area: 3, video: 3, radio: 2, story: 2, money: 2, funny: 2, really: 2,
    only: 2, other: 2, every: 2, never: 2, always: 2, almost: 2, already: 3,
    enough: 2, against: 2, between: 2, through: 1, while: 1, where: 1, their: 1,
    there: 1, these: 1, those: 1, which: 1, would: 1, could: 1, should: 1,
    people: 2, little: 2, middle: 2, bottle: 2, battle: 2, cattle: 2, settle: 2,
    couple: 2, double: 2, trouble: 2, simple: 2, single: 2, table: 2, able: 2,
    local: 2, total: 2, final: 2, fatal: 2, mental: 2, dental: 2, rental: 2,
    several: 3, general: 3, criminal: 3, hospital: 3, animal: 3, physical: 3,
    officer: 3, officers: 3, visitor: 3, senator: 3, governor: 3, operator: 4,
    alligator: 4, refrigerator: 5, opportunity: 5, university: 5, community: 4,
    security: 3, authority: 4, majority: 4, minority: 4, ceremony: 4,
    yesterday: 3, tomorrow: 3, together: 3, forever: 3, however: 3, whatever: 3,
    remember: 3, december: 3, november: 3, september: 3, october: 3, january: 4,
    february: 4, apartment: 3, department: 3, argument: 3, instrument: 3,
    government: 3, agreement: 3, amusement: 3, excitement: 3, retirement: 3,
    requirement: 4, experiment: 4, advertisement: 5,
    different: 3, difficult: 3, beautiful: 3, powerful: 3, wonderful: 3,
    careful: 2, useful: 2, hopeful: 2, harmful: 2, grateful: 2,
    probably: 3, possibly: 3, certainly: 3, suddenly: 3, finally: 3, actually: 4,
    usually: 4, especially: 4, eventually: 5, immediately: 5, unfortunately: 5,
    approximately: 5,
    hundred: 2, ninety: 2, eighty: 2, seventy: 2, sixty: 2, fifty: 2, forty: 2, thirty: 2, twenty: 2,
    times: 1, whole: 1, naked: 2, wicked: 2, sacred: 2, crooked: 2, rugged: 2, ragged: 2,
    dui: 3, atm: 3, kfc: 3, irs: 3, ucf: 3, tsa: 3, suv: 3, bmw: 3, fbi: 3, nyc: 3,
    tiktok: 2, pokemon: 3, pikachu: 3, juggalo: 3, faygo: 2, maduro: 3, ocala: 3,
    alabama: 4, jacksonville: 4, sarasota: 4, everglades: 3, bahamas: 3, disney: 2,
    skyliner: 3, publix: 2, walmart: 2, dunkin: 2, wendys: 2, wendy: 2, outback: 2,
    iguana: 3, iguanas: 3, alligator: 4, gator: 2, gators: 2, python: 2, pythons: 2,
    kangaroo: 3, alpaca: 3, alpacas: 3, manatee: 3, manatees: 3, hamster: 2,
    syringes: 3, syringe: 2, deodorant: 4, colonoscopy: 5, novocaine: 3,
    penitentiary: 5, sally: 2, visitor: 3, glitter: 2, sparkles: 2, sequins: 2,
    recipe: 3, original: 4, crunchwrap: 2, deposit: 3, paperwork: 3, certificate: 4,
    delivered: 3, ambulance: 3, authenticity: 5, algorithm: 4, subscribe: 3,
    sidewalk: 2, bonfire: 2, electric: 3, citation: 3, sewage: 2, sewer: 2,
    complex: 2, spider: 2, mac: 1, cheese: 1, wedges: 2, potato: 3, station: 2,
    moonlight: 2, moonshine: 2, gallons: 2, sloshing: 2, bacon: 2, ramen: 2,
    dalmatian: 3, onesie: 3, lawnmower: 3, mailboxes: 3, crossbow: 2, turtles: 2,
    turtle: 2, snakes: 1, mullet: 2, lamborghini: 4, porsche: 1, scratch: 1,
    million: 2, thousand: 2, dollars: 2, fines: 1, address: 2, mailbox: 2,
    freezing: 2, sidewalk: 2, bruised: 1, bleeding: 2, jaws: 1, walker: 2,
    footlong: 2, smuggled: 2, anguish: 2, marine: 2, locked: 1, flinched: 1,
    hammer: 2, machine: 2, argued: 2, searchlights: 2, locate: 2, switched: 1,
    ordered: 2, wanted: 2, unsigned: 2, bumper: 2, molar: 2, donated: 3,
    appointment: 3, numbing: 2, impact: 2, lecture: 2, stupid: 2, sloshed: 1,
    special: 2, napkin: 2, menu: 2, tile: 1, review: 2, bakery: 3, warden: 2,
    cuffs: 1, spraying: 2, slipped: 1, clowns: 1, stranger: 2, sparkle: 2,
    timeline: 2, badge: 1, carton: 2, crispy: 2, bruise: 1, algorithm: 4,
    demanded: 3, pause: 1, challenge: 2, filmed: 1, aisle: 1, likes: 1, views: 1,
    camera: 3, deputies: 3, subscribed: 2
  };

  var FILLER_WORDS = { too: 1, so: 1, just: 1, then: 1, very: 1 };
  var REPEAT_OK = {
    a: 1, an: 1, the: 1, of: 1, to: 1, in: 1, on: 1, for: 1, with: 1,
    his: 1, her: 1, and: 1, or: 1, at: 1, by: 1, from: 1, it: 1, its: 1,
    he: 1, she: 1, was: 1, is: 1, not: 1, as: 1, be: 1, no: 1
  };

  function isPlainObject(value) {
    return Boolean(value) && typeof value === "object" && !Array.isArray(value);
  }

  function wordSyllables(word) {
    var cleaned = String(word || "").toLowerCase().replace(/[^a-z']/g, "");
    if (!cleaned) return 0;
    if (Object.prototype.hasOwnProperty.call(EXCEPTIONS, cleaned)) return EXCEPTIONS[cleaned];
    if (cleaned.length <= 3) return 1;
    var work = cleaned;
    if (/(?:[^aeiouy]le)$/.test(work)) work = work.slice(0, -1);
    else if (/e$/.test(work) && !/le$/.test(cleaned)) work = work.slice(0, -1);
    var groups = work.match(/[aeiouy]+/g) || [];
    var count = Math.max(1, groups.length);
    if (/(?:[^aeiou]ed)$/.test(cleaned) && count > 1 && !/(?:ted|ded)$/.test(cleaned)) count -= 1;
    return count;
  }

  function lineWords(line) {
    return String(line || "").toLowerCase().match(/[a-z0-9']+/g) || [];
  }

  function lineSyllables(line) {
    var words = lineWords(line);
    var total = 0;
    for (var i = 0; i < words.length; i++) total += wordSyllables(words[i]);
    return total;
  }

  function fillerHits(text) {
    var hits = [];
    var raw = String(text || "");
    if (/\band yes\b/i.test(raw)) hits.push("and yes");
    lineWords(raw).forEach(function (word) {
      if (FILLER_WORDS[word]) hits.push(word);
    });
    return hits;
  }

  function repeatedContentWord(lines) {
    var seen = {};
    var words = lineWords((lines || []).join(" "));
    for (var i = 0; i < words.length; i++) {
      var word = words[i];
      if (REPEAT_OK[word] || word.length < 4) continue;
      seen[word] = (seen[word] || 0) + 1;
      if (seen[word] > 1) return word;
    }
    return "";
  }

  function monthDayKey(month, day) {
    var mm = String(month).padStart(2, "0");
    var dd = String(day).padStart(2, "0");
    return mm + "-" + dd;
  }

  function isValidMonthDay(value) {
    var match = /^(\d{2})-(\d{2})$/.exec(value || "");
    if (!match) return false;
    var month = Number(match[1]);
    var day = Number(match[2]);
    if (month < 1 || month > 12) return false;
    return day >= 1 && day <= MONTHS[month];
  }

  function allMonthDays() {
    var days = [];
    for (var month = 1; month <= 12; month++) {
      for (var day = 1; day <= MONTHS[month]; day++) days.push(monthDayKey(month, day));
    }
    return days;
  }

  function parseMonthDay(value) {
    if (!value) return "";
    var text = String(value).trim();
    var iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
    if (iso) {
      var key = iso[2] + "-" + iso[3];
      return isValidMonthDay(key) ? key : "";
    }
    var md = /^(\d{2})-(\d{2})$/.exec(text);
    if (md && isValidMonthDay(text)) return text;
    return "";
  }

  function readRoute(search, hash) {
    var query = String(search || "");
    if (query.charAt(0) === "?") query = query.slice(1);
    var params = {};
    query.split("&").forEach(function (part) {
      if (!part) return;
      var bits = part.split("=");
      params[decodeURIComponent(bits[0] || "")] = decodeURIComponent((bits.slice(1).join("=") || "").replace(/\+/g, " "));
    });
    var fromQuery = parseMonthDay(params.date);
    if (fromQuery) return fromQuery;
    var rawHash = String(hash || "").replace(/^#/, "");
    return parseMonthDay(rawHash);
  }

  function shareQuery(monthDay) {
    return "?date=" + monthDay;
  }

  function shiftMonthDay(monthDay, delta) {
    var days = allMonthDays();
    var index = days.indexOf(monthDay);
    if (index < 0) return "";
    var count = days.length;
    var next = (index + Number(delta || 0)) % count;
    if (next < 0) next += count;
    return days[next];
  }

  function localMonthDay(date) {
    var now = date || new Date();
    return monthDayKey(now.getMonth() + 1, now.getDate());
  }

  function formatMonthDay(monthDay) {
    var parts = monthDay.split("-");
    var month = Number(parts[0]);
    var day = Number(parts[1]);
    return MONTH_NAMES[month] + " " + day;
  }

  function monthName(month) {
    return MONTH_NAMES[month] || "";
  }

  function normalizeSearch(value) {
    return String(value || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  }

  function storyText(story) {
    return [
      story.title,
      (story.lines || []).join(" "),
      story.headline,
      story.outlet,
      story.published,
      story.monthDay
    ].join(" ");
  }

  function searchStories(stories, query) {
    var needle = normalizeSearch(query);
    if (!needle) return stories.slice();
    var terms = needle.split(" ");
    return stories.filter(function (story) {
      var hay = normalizeSearch(storyText(story));
      return terms.every(function (term) { return hay.indexOf(term) !== -1; });
    });
  }

  function groupByDay(stories) {
    var map = {};
    (stories || []).forEach(function (story) {
      if (!map[story.monthDay]) map[story.monthDay] = [];
      map[story.monthDay].push(story);
    });
    return map;
  }

  function slugId(monthDay, headline) {
    var slug = normalizeSearch(headline).split(" ").slice(0, 6).join("-");
    slug = slug.replace(/[^a-z0-9-]/g, "").replace(/-+/g, "-").replace(/^-|-$/g, "");
    return monthDay + "-" + (slug || "story");
  }

  return {
    SCHEMA_VERSION: SCHEMA_VERSION,
    MONTHS: MONTHS,
    MONTH_NAMES: MONTH_NAMES,
    isPlainObject: isPlainObject,
    wordSyllables: wordSyllables,
    lineSyllables: lineSyllables,
    fillerHits: fillerHits,
    repeatedContentWord: repeatedContentWord,
    monthDayKey: monthDayKey,
    isValidMonthDay: isValidMonthDay,
    allMonthDays: allMonthDays,
    parseMonthDay: parseMonthDay,
    readRoute: readRoute,
    shareQuery: shareQuery,
    shiftMonthDay: shiftMonthDay,
    localMonthDay: localMonthDay,
    formatMonthDay: formatMonthDay,
    monthName: monthName,
    normalizeSearch: normalizeSearch,
    searchStories: searchStories,
    groupByDay: groupByDay,
    slugId: slugId
  };
});

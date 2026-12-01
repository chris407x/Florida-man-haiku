"use strict";

(function (root) {
  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (key) {
      if (key === "class") node.className = attrs[key];
      else if (key === "text") node.textContent = attrs[key];
      else if (key.indexOf("on") === 0 && typeof attrs[key] === "function") node.addEventListener(key.slice(2), attrs[key]);
      else if (attrs[key] === true) node.setAttribute(key, "");
      else if (attrs[key] !== false && attrs[key] != null) node.setAttribute(key, attrs[key]);
    });
    (children || []).forEach(function (child) {
      if (child == null) return;
      node.appendChild(typeof child === "string" ? document.createTextNode(child) : child);
    });
    return node;
  }

  function clear(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  function qualityLabel(story) {
    if (story.quality === "archive") return "Archive snapshot";
    if (story.quality === "aggregator") return "Aggregator";
    if (story.quality === "radio") return "Radio syndication";
    if (story.quality === "partisan") return "Opinion site";
    if (story.quality === "url-date" || story.dateBasis === "url" || story.dateBasis === "byline") return "Date from the article page";
    return "";
  }

  function storyDate(story) {
    var label = Catalog.formatMonthDay(story.monthDay);
    var year = /^(\d{4})-/.exec(story.published || "");
    return year ? label + ", " + year[1] : label;
  }

  function renderStory(story, options) {
    var featured = options && options.featured;
    var poemLines = el("ol", { class: "poem-lines" }, (story.lines || []).map(function (line) {
      return el("li", { text: line });
    }));
    var poem = el("div", { class: "poem" + (featured ? " is-feature" : "") }, [
      el("p", { class: "poem-label", text: "Haiku" }),
      el("p", { class: "poem-kicker", text: story.title }),
      poemLines
    ]);
    var lead = el("header", { class: "story-lead" }, [
      el("p", { class: "story-date", text: storyDate(story) }),
      story.outlet ? el("p", { class: "story-byline", text: story.outlet }) : null,
      el("h3", { class: "story-title" }, [
        el("a", {
          href: story.url,
          target: "_blank",
          rel: "noopener noreferrer",
          text: story.headline
        })
      ])
    ]);
    var noteText = (story.notes && story.notes[0]) || "";
    var badge = qualityLabel(story);
    var bits = [lead];
    if (badge) bits.push(el("p", { class: "source-note", text: badge + (noteText ? ". " + noteText : "") }));
    else if (noteText) bits.push(el("p", { class: "source-note", text: noteText }));
    bits.push(poem);
    return el("article", { class: "story" + (featured ? " is-feature" : "") }, bits);
  }

  function mount(doc, options) {
    var stories = options.stories || [];
    var byDay = Catalog.groupByDay(stories);
    var state = {
      monthDay: options.initialDay || Catalog.localMonthDay(),
      query: "",
      mode: "today"
    };
    if (!byDay[state.monthDay]) state.monthDay = "01-01";

    var status = doc.getElementById("status");
    var results = doc.getElementById("results");
    var calendar = doc.getElementById("calendar");
    var summary = doc.getElementById("summary");
    var stats = doc.getElementById("stats");
    var q = doc.getElementById("q");
    var birthday = doc.getElementById("birthday");
    var copyBtn = doc.getElementById("copy");
    var themeBtn = doc.getElementById("theme");
    var todayBtn = doc.getElementById("today");
    var shareOut = doc.getElementById("share-url");

    function themeName() {
      return doc.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
    }

    function paintThemeButton() {
      var light = themeName() === "light";
      themeBtn.textContent = light ? "Dark theme" : "Light theme";
      themeBtn.setAttribute("aria-pressed", light ? "true" : "false");
    }

    function shareUrl() {
      var url = new URL(doc.location.href);
      url.hash = "";
      url.search = Catalog.shareQuery(state.monthDay);
      return url.toString();
    }

    function writeRoute() {
      if (!options.syncUrl) return;
      var next = Catalog.shareQuery(state.monthDay);
      if (doc.location.search !== next || doc.location.hash) {
        history.replaceState(null, "", next);
      }
    }

    function setDay(monthDay, pushMode) {
      if (!Catalog.isValidMonthDay(monthDay) || !byDay[monthDay]) return;
      state.monthDay = monthDay;
      state.mode = pushMode || "day";
      state.query = "";
      if (q) q.value = "";
      writeRoute();
      render();
    }

    function renderStats() {
      clear(stats);
      var days = Object.keys(byDay).length;
      [["Days", String(days)], ["Stories", String(stories.length)]].forEach(function (pair) {
        stats.appendChild(el("div", {}, [
          el("dt", { text: pair[0] }),
          el("dd", { text: pair[1] })
        ]));
      });
    }

    function renderToday() {
      var list = byDay[state.monthDay] || [];
      var wrap = el("div", {});
      wrap.appendChild(el("p", { class: "kicker", text: state.mode === "today" ? "Today" : "This date" }));
      list.forEach(function (story, index) {
        wrap.appendChild(renderStory(story, { featured: index === 0 }));
      });
      if (list.length > 1) {
        wrap.appendChild(el("p", { class: "section-note", text: list.length + " sourced haiku for this date." }));
      }
      return wrap;
    }

    function renderSearch() {
      var found = Catalog.searchStories(stories, state.query);
      var wrap = el("div", {});
      wrap.appendChild(el("h2", { text: "Search" }));
      if (!found.length) {
        wrap.appendChild(el("p", { class: "empty", text: "No haiku matched that search." }));
        return wrap;
      }
      found.slice(0, 40).forEach(function (story) {
        var card = renderStory(story, {});
        card.appendChild(el("button", {
          type: "button",
          class: "btn",
          text: "Open " + Catalog.formatMonthDay(story.monthDay),
          onclick: function () { setDay(story.monthDay, "day"); }
        }));
        wrap.appendChild(card);
      });
      if (found.length > 40) {
        wrap.appendChild(el("p", { class: "section-note", text: "Showing 40 of " + found.length + "." }));
      }
      return wrap;
    }

    function renderCalendar() {
      clear(calendar);
      for (var month = 1; month <= 12; month++) {
        var grid = el("div", { class: "month" });
        grid.appendChild(el("h3", { text: Catalog.monthName(month) }));
        var cells = el("div", { class: "days", role: "list" });
        for (var day = 1; day <= Catalog.MONTHS[month]; day++) {
          var key = Catalog.monthDayKey(month, day);
          var count = (byDay[key] || []).length;
          var button = el("button", {
            type: "button",
            class: "day" + (key === state.monthDay ? " is-on" : "") + (count ? "" : " is-empty"),
            text: String(day),
            title: Catalog.formatMonthDay(key) + (count > 1 ? " (" + count + ")" : ""),
            "aria-pressed": key === state.monthDay ? "true" : "false",
            "aria-label": Catalog.formatMonthDay(key) + ", " + count + (count === 1 ? " haiku" : " haiku"),
            onclick: (function (monthDay) {
              return function () { setDay(monthDay, "day"); results.focus(); };
            })(key)
          });
          if (count > 1) button.appendChild(el("i", { "aria-hidden": "true" }));
          cells.appendChild(button);
        }
        grid.appendChild(cells);
        calendar.appendChild(grid);
      }
    }

    function render() {
      var showingSearch = state.query.trim().length > 0;
      status.textContent = showingSearch
        ? "Searching “" + state.query.trim() + "”."
        : Catalog.formatMonthDay(state.monthDay) + ".";
      summary.textContent = stories.length + " sourced haiku across " + Object.keys(byDay).length + " days, including February 29.";
      clear(results);
      results.appendChild(showingSearch ? renderSearch() : renderToday());
      if (shareOut) shareOut.textContent = shareUrl();
      if (birthday && !birthday.matches(":focus")) {
        var year = (new Date()).getFullYear();
        var probe = year + "-" + state.monthDay;
        var parsed = new Date(probe + "T12:00:00");
        if (parsed.getMonth() + 1 === Number(state.monthDay.slice(0, 2))) birthday.value = probe;
      }
      renderCalendar();
      doc.querySelectorAll("[data-mode]").forEach(function (button) {
        button.setAttribute("aria-pressed", button.getAttribute("data-mode") === (showingSearch ? "search" : "today") ? "true" : "false");
      });
    }

    themeBtn.addEventListener("click", function () {
      var next = themeName() === "light" ? "dark" : "light";
      if (next === "dark") doc.documentElement.removeAttribute("data-theme");
      else doc.documentElement.setAttribute("data-theme", "light");
      try { localStorage.setItem("fmh-theme", next); } catch (error) {}
      paintThemeButton();
    });

    q.addEventListener("input", function () {
      state.query = q.value;
      state.mode = state.query.trim() ? "search" : "day";
      render();
    });

    birthday.addEventListener("change", function () {
      var key = Catalog.parseMonthDay(birthday.value);
      if (key) setDay(key, "day");
    });

    copyBtn.addEventListener("click", function () {
      var url = shareUrl();
      function done(ok) {
        copyBtn.textContent = ok ? "Copied" : "Copy failed";
        setTimeout(function () { copyBtn.textContent = "Copy share link"; }, 1600);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(function () { done(true); }, function () { done(false); });
      } else done(false);
    });

    todayBtn.addEventListener("click", function () {
      setDay(Catalog.localMonthDay(), "today");
    });

    doc.addEventListener("keydown", function (event) {
      if (event.key === "/" && doc.activeElement !== q && doc.activeElement !== birthday) {
        event.preventDefault();
        q.focus();
      }
    });

    window.addEventListener("popstate", function () {
      var routed = Catalog.readRoute(doc.location.search, doc.location.hash);
      if (routed && byDay[routed]) {
        state.monthDay = routed;
        state.mode = "day";
        render();
      }
    });

    renderStats();
    paintThemeButton();
    var routed = Catalog.readRoute(doc.location.search, doc.location.hash);
    if (routed && byDay[routed]) {
      state.monthDay = routed;
      state.mode = "day";
    } else {
      state.mode = "today";
      state.monthDay = Catalog.localMonthDay();
      if (!byDay[state.monthDay]) state.monthDay = "01-01";
    }
    render();
    return { setDay: setDay, state: state };
  }

  root.HaikuView = { mount: mount };
})(typeof globalThis !== "undefined" ? globalThis : this);

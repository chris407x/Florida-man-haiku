"use strict";

(function () {
  var status = document.getElementById("status");
  if (typeof Catalog === "undefined" || typeof HaikuView === "undefined") {
    if (status) status.textContent = "The page scripts did not load.";
    return;
  }

  function loadJson(url) {
    return fetch(url).then(function (res) {
      if (!res.ok) throw new Error(url);
      return res.json();
    });
  }

  loadJson("data/stories.json").then(function (data) {
    if (!data || !Array.isArray(data.stories)) throw new Error("stories shape");
    HaikuView.mount(document, { stories: data.stories, syncUrl: true });
  }).catch(function () {
    if (status) status.textContent = "Could not load the haiku file. Serve this folder with a local web server so the JSON can be read.";
  });
})();

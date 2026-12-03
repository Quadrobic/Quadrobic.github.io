/* A quiet invitation, unlocked only by Return in the canonical treatise. */
(function () {
  "use strict";
  const KEY = "iqj-black-sun-unlocked";
  const english = document.documentElement.lang !== "ru";
  let link;
  function show() {
    if (link) return;
    link = document.createElement("a");
    link.id = "black-sun-entry";
    link.href = english ? "game.html?lang=en" : "game.html";
    const label = english ? "Black Sun · Play" : "Чёрное солнце · Играть";
    link.setAttribute("aria-label", label); link.title = label;
    const sun = document.createElement("span"); sun.setAttribute("aria-hidden", "true");
    link.append(sun); document.body.append(link);
  }
  addEventListener("reading:return", () => {
    try { localStorage.setItem(KEY, "yes"); } catch (_) {}
    // The invitation appears after the return transition, not over its explosion.
    setTimeout(show, matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1500);
  });
  try {
    if (localStorage.getItem(KEY) === "yes" || localStorage.getItem("iqj-offline-returned") === "yes") show();
  } catch (_) {}
})();

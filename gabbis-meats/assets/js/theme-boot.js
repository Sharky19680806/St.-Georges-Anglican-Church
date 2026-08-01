/* Applies the saved theme before first paint so there is no flash of the
   wrong palette. Must be loaded synchronously in <head>, before the CSS
   has a chance to render. Keep this file tiny. */
(function () {
  "use strict";
  document.documentElement.classList.add("no-js");
  try {
    var saved = localStorage.getItem("gm-theme");
    if (saved === "dark" || saved === "light") {
      document.documentElement.setAttribute("data-theme", saved);
    }
  } catch (err) {
    /* storage unavailable — fall back to the prefers-color-scheme default */
  }
})();

/* Gabbi's Meats — shared behaviour for every page.
   Mobile nav, theme toggle, scroll reveal. Loaded on all pages. */
(function () {
  "use strict";

  document.documentElement.classList.remove("no-js");

  /* ---- Mobile nav -------------------------------------------------------- */
  var toggle = document.querySelector(".nav-toggle");
  var mobileNav = document.getElementById("mobile-nav");

  if (toggle && mobileNav) {
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      mobileNav.hidden = open;
    });

    // Close the menu when a link is followed or Escape is pressed, so the
    // panel never stays open over the destination anchor.
    mobileNav.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        toggle.setAttribute("aria-expanded", "false");
        mobileNav.hidden = true;
      }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !mobileNav.hidden) {
        toggle.setAttribute("aria-expanded", "false");
        mobileNav.hidden = true;
        toggle.focus();
      }
    });
  }

  /* ---- Theme toggle ------------------------------------------------------ */
  var themeBtn = document.querySelector(".theme-toggle");

  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var root = document.documentElement;
      var current = root.getAttribute("data-theme");
      // With no explicit choice yet, flip away from whatever the OS gives us.
      if (!current) {
        current = window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light";
      }
      var next = current === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      themeBtn.setAttribute(
        "aria-label",
        next === "dark" ? "Switch to light mode" : "Switch to dark mode"
      );
      try {
        localStorage.setItem("gm-theme", next);
      } catch (err) {
        /* storage blocked — theme still applies for this page view */
      }
    });
  }

  /* ---- Scroll reveal ----------------------------------------------------- */
  var revealables = document.querySelectorAll(".reveal");

  if (revealables.length) {
    if (
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      revealables.forEach(function (el) {
        el.classList.add("is-visible");
      });
    } else {
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.05 }
      );
      revealables.forEach(function (el) {
        observer.observe(el);
      });
    }
  }

  /* ---- Current year in footers ------------------------------------------ */
  var yearEls = document.querySelectorAll("[data-year]");
  yearEls.forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });
})();

/* ==========================================================
   StudyHub - common.js
   Shared on every page: theme toggle,
   active nav link, and a tiny localStorage helper.
   ========================================================== */

"use strict";

/** Safe localStorage wrapper. All keys are prefixed with "sh_". */
const Store = {
  get(key, fallback) {
    try {
      const raw = localStorage.getItem("sh_" + key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (err) {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem("sh_" + key, JSON.stringify(value));
    } catch (err) {
      /* storage may be full or blocked - ignore */
    }
  },
};

/** Returns today's date as YYYY-MM-DD in local time. */
function todayStr() {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return d.getFullYear() + "-" + m + "-" + day;
}

document.addEventListener("DOMContentLoaded", function () {
  const root = document.documentElement;

  // ----- Theme (light / dark) -----
  const themeBtn = document.getElementById("themeBtn");
  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    if (themeBtn) themeBtn.textContent = theme === "dark" ? "☀️" : "🌙";
  }
  applyTheme(Store.get("theme", "light"));
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
      Store.set("theme", next);
    });
  }

  // ----- Highlight the current page in the nav -----
  const page = document.body.getAttribute("data-page");
  document.querySelectorAll(".nav-links a").forEach(function (link) {
    if (link.getAttribute("data-page") === page) {
      link.classList.add("active");
      link.setAttribute("aria-current", "page");
    }
  });

  // ----- Footer year -----
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
});

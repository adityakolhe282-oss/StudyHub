/* ==========================================================
   StudyHub - dashboard.js  (Home page)
   Reads data saved by the other pages and shows a summary.
   ========================================================== */

"use strict";

document.addEventListener("DOMContentLoaded", function () {
  // ----- Greeting based on the time of day -----
  const hour = new Date().getHours();
  let greeting = "Good evening";
  if (hour < 12) greeting = "Good morning";
  else if (hour < 17) greeting = "Good afternoon";
  document.getElementById("greeting").textContent = greeting + "! Ready to study?";

  // ----- Stats -----
  const tasks = Store.get("tasks", []);
  const done = tasks.filter(function (t) { return t.done; }).length;
  document.getElementById("statDone").textContent = done;
  document.getElementById("statPending").textContent = tasks.length - done;

  const focusLog = Store.get("focusLog", {});
  document.getElementById("statFocus").textContent = focusLog[todayStr()] || 0;

  const gpa = Store.get("gpa", null);
  if (gpa) {
    document.getElementById("statGpa").textContent = gpa.value.toFixed(2);
    document.getElementById("statGpaLabel").textContent = "Latest GPA (out of " + gpa.scale + ")";
  }

  // ----- "Today" note in the hero -----
  const now = new Date();
  document.getElementById("noteWeekday").textContent = now.toLocaleDateString("en-US", { weekday: "long" });
  document.getElementById("noteDay").textContent = now.getDate();
  document.getElementById("noteMonth").textContent = now.toLocaleDateString("en-US", { month: "short" });
  const today = todayStr();
  const open = tasks.filter(function (t) { return !t.done; });
  document.getElementById("noteDue").textContent = open.filter(function (t) { return t.due === today; }).length;
  document.getElementById("noteOverdue").textContent = open.filter(function (t) { return t.due && t.due < today; }).length;
  document.getElementById("noteFocus").textContent = focusLog[today] || 0;

  // ----- Up next: 3 pending tasks, earliest due date first -----
  const list = document.getElementById("upNext");
  const pending = tasks
    .filter(function (t) { return !t.done; })
    .sort(function (a, b) {
      if (!a.due && !b.due) return 0;
      if (!a.due) return 1;
      if (!b.due) return -1;
      return a.due.localeCompare(b.due);
    })
    .slice(0, 3);

  if (pending.length === 0) {
    const li = document.createElement("li");
    li.className = "empty";
    li.textContent = tasks.length === 0
      ? "No tasks yet. Add your first task!"
      : "All caught up. Great work!";
    list.appendChild(li);
  } else {
    pending.forEach(function (t) {
      const li = document.createElement("li");
      li.className = "task p-" + t.priority;

      const info = document.createElement("div");
      info.className = "info";

      const title = document.createElement("div");
      title.className = "title";
      title.textContent = t.title;

      const meta = document.createElement("div");
      meta.className = "meta";
      meta.textContent = (t.subject ? t.subject + " · " : "") + (t.due ? "Due " + t.due : "No due date");

      info.appendChild(title);
      info.appendChild(meta);
      li.appendChild(info);
      list.appendChild(li);
    });
  }

  // ----- Thought for today (changes each day) -----
  const quotes = [
    "Small steps every day add up to big results.",
    "Start before you feel ready. Momentum will do the rest.",
    "A focused hour beats a distracted afternoon.",
    "Done is better than perfect. Finish, then improve.",
    "Break big goals into tiny tasks and tick them off one by one.",
    "Rest is part of studying. Take your breaks.",
    "Consistency matters more than intensity.",
  ];
  const dayNumber = Math.floor(Date.now() / 86400000);
  document.getElementById("quoteText").textContent = quotes[dayNumber % quotes.length];
});

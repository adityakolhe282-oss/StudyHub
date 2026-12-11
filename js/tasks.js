/* ==========================================================
   StudyHub - tasks.js  (Task Manager)
   Features: add, edit, delete, complete, search, filter,
   sort by due date, progress bar, saved in localStorage.
   ========================================================== */

"use strict";

document.addEventListener("DOMContentLoaded", function () {
  // ----- Elements -----
  const form = document.getElementById("taskForm");
  const titleInput = document.getElementById("title");
  const subjectInput = document.getElementById("subject");
  const priorityInput = document.getElementById("priority");
  const dueInput = document.getElementById("due");
  const titleError = document.getElementById("titleError");
  const submitBtn = document.getElementById("submitBtn");
  const cancelBtn = document.getElementById("cancelBtn");
  const formTitle = document.getElementById("formTitle");
  const listEl = document.getElementById("taskList");
  const searchInput = document.getElementById("search");
  const filterBox = document.getElementById("filters");
  const clearDoneBtn = document.getElementById("clearDone");
  const progressLabel = document.getElementById("progressLabel");
  const progressPct = document.getElementById("progressPct");
  const progressFill = document.getElementById("progressFill");
  const progressBar = document.getElementById("progressBar");

  // ----- State -----
  let tasks = Store.get("tasks", []);
  let currentFilter = "all";
  let editingId = null;

  function save() {
    Store.set("tasks", tasks);
    render();
  }

  // ----- Form handling -----
  function resetForm() {
    form.reset();
    priorityInput.value = "medium";
    editingId = null;
    formTitle.textContent = "Add a new task";
    submitBtn.textContent = "Add task";
    cancelBtn.classList.add("hidden");
    titleError.textContent = "";
    titleInput.parentElement.classList.remove("invalid");
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    const title = titleInput.value.trim();

    if (title === "") {
      titleError.textContent = "Please enter a task title.";
      titleInput.parentElement.classList.add("invalid");
      titleInput.focus();
      return;
    }

    if (editingId !== null) {
      const task = tasks.find(function (t) { return t.id === editingId; });
      if (task) {
        task.title = title;
        task.subject = subjectInput.value.trim();
        task.priority = priorityInput.value;
        task.due = dueInput.value;
      }
    } else {
      tasks.push({
        id: Date.now(),
        title: title,
        subject: subjectInput.value.trim(),
        priority: priorityInput.value,
        due: dueInput.value,
        done: false,
      });
    }
    resetForm();
    save();
  });

  titleInput.addEventListener("input", function () {
    titleError.textContent = "";
    titleInput.parentElement.classList.remove("invalid");
  });

  cancelBtn.addEventListener("click", resetForm);

  // ----- Filters, search, clear -----
  filterBox.addEventListener("click", function (event) {
    const btn = event.target.closest(".chip");
    if (!btn) return;
    currentFilter = btn.getAttribute("data-filter");
    filterBox.querySelectorAll(".chip").forEach(function (c) { c.classList.remove("active"); });
    btn.classList.add("active");
    render();
  });

  searchInput.addEventListener("input", render);

  clearDoneBtn.addEventListener("click", function () {
    const doneCount = tasks.filter(function (t) { return t.done; }).length;
    if (doneCount === 0) return;
    if (confirm("Remove " + doneCount + " completed task(s)?")) {
      tasks = tasks.filter(function (t) { return !t.done; });
      save();
    }
  });

  // ----- Actions inside the list (event delegation) -----
  listEl.addEventListener("click", function (event) {
    const item = event.target.closest(".task");
    if (!item) return;
    const id = Number(item.getAttribute("data-id"));

    if (event.target.matches(".btn-delete")) {
      tasks = tasks.filter(function (t) { return t.id !== id; });
      if (editingId === id) resetForm();
      save();
    } else if (event.target.matches(".btn-edit")) {
      const task = tasks.find(function (t) { return t.id === id; });
      if (!task) return;
      editingId = id;
      titleInput.value = task.title;
      subjectInput.value = task.subject;
      priorityInput.value = task.priority;
      dueInput.value = task.due;
      formTitle.textContent = "Edit task";
      submitBtn.textContent = "Save changes";
      cancelBtn.classList.remove("hidden");
      window.scrollTo({ top: 0, behavior: "smooth" });
      titleInput.focus();
    }
  });

  listEl.addEventListener("change", function (event) {
    if (!event.target.matches("input[type='checkbox']")) return;
    const id = Number(event.target.closest(".task").getAttribute("data-id"));
    const task = tasks.find(function (t) { return t.id === id; });
    if (task) {
      task.done = event.target.checked;
      save();
    }
  });

  // ----- Rendering -----
  function visibleTasks() {
    const query = searchInput.value.trim().toLowerCase();
    return tasks
      .filter(function (t) {
        if (currentFilter === "active" && t.done) return false;
        if (currentFilter === "done" && !t.done) return false;
        if (query) {
          const text = (t.title + " " + t.subject).toLowerCase();
          if (text.indexOf(query) === -1) return false;
        }
        return true;
      })
      .sort(function (a, b) {
        if (a.done !== b.done) return a.done ? 1 : -1; // unfinished first
        if (a.due && b.due) return a.due.localeCompare(b.due);
        if (a.due) return -1;
        if (b.due) return 1;
        return a.id - b.id;
      });
  }

  function render() {
    // Task list
    listEl.innerHTML = "";
    const items = visibleTasks();

    if (items.length === 0) {
      const li = document.createElement("li");
      li.className = "empty";
      li.textContent = tasks.length === 0
        ? "No tasks yet. Add one above to get started."
        : "No tasks match your search or filter.";
      listEl.appendChild(li);
    }

    const today = todayStr();
    items.forEach(function (t) {
      const li = document.createElement("li");
      li.className = "task p-" + t.priority + (t.done ? " done" : "");
      li.setAttribute("data-id", t.id);

      const check = document.createElement("input");
      check.type = "checkbox";
      check.checked = t.done;
      check.setAttribute("aria-label", "Mark \"" + t.title + "\" as done");

      const info = document.createElement("div");
      info.className = "info";

      const title = document.createElement("div");
      title.className = "title";
      title.textContent = t.title;

      const meta = document.createElement("div");
      meta.className = "meta";

      const prio = document.createElement("span");
      prio.textContent = t.priority.charAt(0).toUpperCase() + t.priority.slice(1) + " priority";
      meta.appendChild(prio);

      if (t.subject) {
        const subj = document.createElement("span");
        subj.textContent = "📘 " + t.subject;
        meta.appendChild(subj);
      }
      if (t.due) {
        const due = document.createElement("span");
        const overdue = !t.done && t.due < today;
        due.textContent = "📅 " + t.due + (overdue ? " (overdue)" : "");
        if (overdue) due.className = "overdue";
        meta.appendChild(due);
      }

      info.appendChild(title);
      info.appendChild(meta);

      const actions = document.createElement("div");
      actions.className = "actions";

      const editBtn = document.createElement("button");
      editBtn.className = "btn secondary small btn-edit";
      editBtn.textContent = "Edit";

      const delBtn = document.createElement("button");
      delBtn.className = "btn danger small btn-delete";
      delBtn.textContent = "Delete";

      actions.appendChild(editBtn);
      actions.appendChild(delBtn);

      li.appendChild(check);
      li.appendChild(info);
      li.appendChild(actions);
      listEl.appendChild(li);
    });

    // Progress bar
    const doneCount = tasks.filter(function (t) { return t.done; }).length;
    const pct = tasks.length === 0 ? 0 : Math.round((doneCount / tasks.length) * 100);
    progressLabel.textContent = doneCount + " of " + tasks.length + " tasks done";
    progressPct.textContent = pct + "%";
    progressFill.style.width = pct + "%";
    progressBar.setAttribute("aria-valuenow", pct);
  }

  render();
});

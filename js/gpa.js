/* ==========================================================
   StudyHub - gpa.js  (GPA Calculator)
   Weighted GPA = sum(credits x grade points) / sum(credits)
   Supports a 10-point and a 4-point grading scale.
   ========================================================== */

"use strict";

document.addEventListener("DOMContentLoaded", function () {
  // ----- Grade tables -----
  const GRADES = {
    "10": [
      ["O", 10], ["A+", 9], ["A", 8], ["B+", 7], ["B", 6], ["C", 5], ["P", 4], ["F", 0],
    ],
    "4": [
      ["A", 4.0], ["A-", 3.7], ["B+", 3.3], ["B", 3.0], ["B-", 2.7],
      ["C+", 2.3], ["C", 2.0], ["D", 1.0], ["F", 0],
    ],
  };

  // ----- Elements -----
  const scaleSelect = document.getElementById("scale");
  const coursesBox = document.getElementById("courses");
  const addBtn = document.getElementById("addCourse");
  const calcBtn = document.getElementById("calcBtn");
  const resetBtn = document.getElementById("resetBtn");
  const errorBox = document.getElementById("gpaError");
  const resultBox = document.getElementById("result");
  const gpaValue = document.getElementById("gpaValue");
  const gpaDetail = document.getElementById("gpaDetail");

  // ----- Course rows -----
  function addCourse(name, credits, grade) {
    const row = document.createElement("div");
    row.className = "course-row";

    const nameInput = document.createElement("input");
    nameInput.type = "text";
    nameInput.className = "c-name";
    nameInput.placeholder = "Course name (optional)";
    nameInput.value = name || "";
    nameInput.setAttribute("aria-label", "Course name");

    const creditInput = document.createElement("input");
    creditInput.type = "number";
    creditInput.className = "c-credits";
    creditInput.min = "0.5";
    creditInput.max = "10";
    creditInput.step = "0.5";
    creditInput.placeholder = "e.g. 3";
    creditInput.value = credits || "";
    creditInput.setAttribute("aria-label", "Credits");

    const gradeSelect = document.createElement("select");
    gradeSelect.className = "c-grade";
    gradeSelect.setAttribute("aria-label", "Grade");
    fillGrades(gradeSelect, grade);

    const removeWrap = document.createElement("div");
    removeWrap.className = "remove-wrap";
    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "btn danger small";
    removeBtn.textContent = "Remove";
    removeBtn.addEventListener("click", function () {
      if (coursesBox.children.length > 1) {
        row.remove();
      } else {
        // keep at least one row - just clear it
        nameInput.value = "";
        creditInput.value = "";
        gradeSelect.selectedIndex = 0;
      }
    });
    removeWrap.appendChild(removeBtn);

    row.appendChild(nameInput);
    row.appendChild(creditInput);
    row.appendChild(gradeSelect);
    row.appendChild(removeWrap);
    coursesBox.appendChild(row);
  }

  function fillGrades(select, selected) {
    select.innerHTML = "";
    GRADES[scaleSelect.value].forEach(function (g) {
      const opt = document.createElement("option");
      opt.value = g[1];
      opt.textContent = g[0] + " (" + g[1] + ")";
      if (g[0] === selected) opt.selected = true;
      select.appendChild(opt);
    });
  }

  // When the scale changes, rebuild every grade dropdown
  scaleSelect.addEventListener("change", function () {
    coursesBox.querySelectorAll(".c-grade").forEach(function (sel) { fillGrades(sel); });
    resultBox.classList.add("hidden");
    errorBox.textContent = "";
  });

  addBtn.addEventListener("click", function () { addCourse(); });

  resetBtn.addEventListener("click", function () {
    coursesBox.innerHTML = "";
    for (let i = 0; i < 3; i++) addCourse();
    resultBox.classList.add("hidden");
    errorBox.textContent = "";
  });

  // ----- Calculation -----
  calcBtn.addEventListener("click", function () {
    errorBox.textContent = "";
    let totalPoints = 0;
    let totalCredits = 0;
    let filled = 0;
    let problem = "";

    coursesBox.querySelectorAll(".course-row").forEach(function (row) {
      const creditText = row.querySelector(".c-credits").value.trim();
      if (creditText === "") return; // ignore empty rows

      const credits = parseFloat(creditText);
      if (isNaN(credits) || credits <= 0 || credits > 10) {
        problem = "Credits must be a number between 0.5 and 10.";
        return;
      }
      const points = parseFloat(row.querySelector(".c-grade").value);
      totalPoints += credits * points;
      totalCredits += credits;
      filled++;
    });

    if (problem) {
      errorBox.textContent = problem;
      resultBox.classList.add("hidden");
      return;
    }
    if (filled === 0) {
      errorBox.textContent = "Enter the credits for at least one course.";
      resultBox.classList.add("hidden");
      return;
    }

    const gpa = totalPoints / totalCredits;
    const scale = Number(scaleSelect.value);

    gpaValue.textContent = gpa.toFixed(2);
    gpaDetail.textContent = filled + " course(s) · " + totalCredits + " credits · scale of " + scale;
    resultBox.classList.remove("hidden");

    // Save for the dashboard on the home page
    Store.set("gpa", { value: gpa, scale: scale, credits: totalCredits });
  });

  // ----- Init: three empty rows to start -----
  for (let i = 0; i < 3; i++) addCourse();
});

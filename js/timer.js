/* ==========================================================
   StudyHub - timer.js  (Pomodoro focus timer)
   Features: focus / short / long modes, start-pause-reset-skip,
   progress ring, sound alert, session counter, custom durations.
   ========================================================== */

"use strict";

document.addEventListener("DOMContentLoaded", function () {
  // ----- Elements -----
  const timeText = document.getElementById("timeText");
  const modeText = document.getElementById("modeText");
  const ringFg = document.getElementById("ringFg");
  const startBtn = document.getElementById("startBtn");
  const resetBtn = document.getElementById("resetBtn");
  const skipBtn = document.getElementById("skipBtn");
  const modeTabs = document.getElementById("modeTabs");
  const dotsBox = document.getElementById("dots");
  const todayCount = document.getElementById("todayCount");
  const setFocus = document.getElementById("setFocus");
  const setShort = document.getElementById("setShort");
  const setLong = document.getElementById("setLong");
  const saveSettings = document.getElementById("saveSettings");
  const settingsError = document.getElementById("settingsError");

  // ----- Constants & state -----
  const MODE_NAMES = { focus: "Focus", short: "Short break", long: "Long break" };
  const CIRCUMFERENCE = 2 * Math.PI * 90; // matches r="90" in the SVG
  ringFg.style.strokeDasharray = CIRCUMFERENCE;

  let settings = Store.get("timerSettings", { focus: 25, short: 5, long: 15 });
  let mode = "focus";
  let totalSeconds = settings.focus * 60;
  let remaining = totalSeconds;
  let running = false;
  let endTime = 0;
  let intervalId = null;
  let cycleCount = 0; // focus sessions finished in the current cycle of 4

  // ----- Helpers -----
  function formatTime(seconds) {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
  }

  function updateDisplay() {
    timeText.textContent = formatTime(remaining);
    modeText.textContent = MODE_NAMES[mode];
    document.body.setAttribute("data-mode", mode); // lets the CSS tint the card per mode
    const progress = totalSeconds === 0 ? 0 : remaining / totalSeconds;
    ringFg.style.strokeDashoffset = CIRCUMFERENCE * (1 - progress);
    ringFg.style.stroke = mode === "focus" ? "var(--primary)" : "var(--accent)";
    document.title = (running ? formatTime(remaining) + " - " : "") + "StudyHub - Focus Timer";
  }

  function updateDots() {
    dotsBox.innerHTML = "";
    for (let i = 0; i < 4; i++) {
      const dot = document.createElement("span");
      dot.className = "dot" + (i < cycleCount ? " filled" : "");
      dotsBox.appendChild(dot);
    }
    const log = Store.get("focusLog", {});
    todayCount.textContent = log[todayStr()] || 0;
  }

  function beep() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      [0, 0.25, 0.5].forEach(function (delay) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.frequency.value = 880;
        gain.gain.value = 0.15;
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + delay);
        osc.stop(ctx.currentTime + delay + 0.15);
      });
    } catch (err) {
      /* audio not available - ignore */
    }
  }

  // ----- Timer logic -----
  function stopTimer() {
    running = false;
    clearInterval(intervalId);
    intervalId = null;
    startBtn.textContent = remaining === totalSeconds ? "Start" : "Resume";
  }

  function setMode(newMode) {
    stopTimer();
    mode = newMode;
    totalSeconds = settings[mode] * 60;
    remaining = totalSeconds;
    startBtn.textContent = "Start";
    modeTabs.querySelectorAll(".chip").forEach(function (chip) {
      chip.classList.toggle("active", chip.getAttribute("data-mode") === mode);
    });
    updateDisplay();
  }

  function tick() {
    remaining = Math.max(0, Math.round((endTime - Date.now()) / 1000));
    updateDisplay();
    if (remaining === 0) finishSession();
  }

  function finishSession() {
    stopTimer();
    beep();

    if (mode === "focus") {
      // Record the finished focus session
      const log = Store.get("focusLog", {});
      log[todayStr()] = (log[todayStr()] || 0) + 1;
      Store.set("focusLog", log);
      cycleCount++;

      if (cycleCount >= 4) {
        cycleCount = 0;
        setMode("long");
      } else {
        setMode("short");
      }
    } else {
      setMode("focus");
    }
    updateDots();
  }

  startBtn.addEventListener("click", function () {
    if (running) {
      stopTimer();
      updateDisplay();
      return;
    }
    running = true;
    endTime = Date.now() + remaining * 1000;
    intervalId = setInterval(tick, 250);
    startBtn.textContent = "Pause";
    updateDisplay();
  });

  resetBtn.addEventListener("click", function () {
    setMode(mode);
  });

  skipBtn.addEventListener("click", function () {
    // Skipping a focus session does not count it as completed
    if (mode === "focus") {
      setMode(cycleCount >= 3 ? "long" : "short");
    } else {
      setMode("focus");
    }
  });

  modeTabs.addEventListener("click", function (event) {
    const btn = event.target.closest(".chip");
    if (btn) setMode(btn.getAttribute("data-mode"));
  });

  // ----- Settings -----
  function loadSettingsIntoForm() {
    setFocus.value = settings.focus;
    setShort.value = settings.short;
    setLong.value = settings.long;
  }

  saveSettings.addEventListener("click", function () {
    const f = parseInt(setFocus.value, 10);
    const s = parseInt(setShort.value, 10);
    const l = parseInt(setLong.value, 10);

    const valid = function (n, max) { return Number.isInteger(n) && n >= 1 && n <= max; };
    if (!valid(f, 120) || !valid(s, 60) || !valid(l, 60)) {
      settingsError.textContent = "Enter whole numbers: focus 1-120, breaks 1-60.";
      return;
    }
    settingsError.textContent = "";
    settings = { focus: f, short: s, long: l };
    Store.set("timerSettings", settings);
    setMode(mode);
  });

  // ----- Init -----
  loadSettingsIntoForm();
  setMode("focus");
  updateDots();
});

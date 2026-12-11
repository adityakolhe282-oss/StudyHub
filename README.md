# StudyHub

A student productivity website built with plain HTML, CSS and JavaScript (no libraries or frameworks).

## How to run
1. Extract the ZIP.
2. Open `index.html` in any modern browser (Chrome, Edge, Firefox). No server needed.

## Features
- **Home dashboard**: greeting, live stats from the other pages, next tasks, daily thought
- **Task Manager**: add, edit, delete, complete, search, filter, priority, due dates, progress bar
- **Focus Timer**: Pomodoro timer with focus / short / long breaks, progress ring, sound alert, custom durations
- **GPA Calculator**: weighted GPA on a 10-point or 4-point scale
- **Contact form**: validation for name, email and message, plus a FAQ section
- **Dark mode** and **responsive layout** on every page
- Data is saved in the browser with `localStorage`

## Folder structure
```
StudyHub/
  index.html      Home dashboard
  tasks.html      Task Manager
  timer.html      Focus Timer
  gpa.html        GPA Calculator
  contact.html    Contact form + FAQ
  about.html      About + team
  css/style.css   Shared styles for all pages
  js/common.js    Theme toggle, menu, storage helper (all pages)
  js/dashboard.js Home page logic
  js/tasks.js     Task Manager logic
  js/timer.js     Timer logic
  js/gpa.js       GPA logic
  js/contact.js   Form validation
  images/logo.svg Logo and favicon
```

## Work split (4 members)
| Member | Module | Files |
|---|---|---|
| 1 | Home dashboard, navigation, About page, shared CSS | index.html, about.html, js/dashboard.js, js/common.js, css/style.css |
| 2 | Task Manager | tasks.html, js/tasks.js |
| 3 | Focus Timer | timer.html, js/timer.js |
| 4 | GPA Calculator and Contact form | gpa.html, js/gpa.js, contact.html, js/contact.js |

# Personal Productivity Tracker

A browser-based daily planning tool built with HTML, CSS, and vanilla JavaScript.

**Live demo:** https://lalan-lahera.github.io/personal-productivity-tracker/

## What it does
- Create tasks with estimated duration, energy level, and priority.
- Mark tasks complete, undo completion, and remove tasks.
- Plan time blocks for focus, meetings, and recovery.
- View a completion-based focus score, planned deep-work time, recovery time, and task count.
- Write and save daily reflection notes.

## Data and privacy
The app stores planner data in the browser's `localStorage`. Data stays in that browser on that device; it is not an account-based cloud sync service. Clearing browser site data can remove saved entries. Use the **Save Reflection** button after editing reflection notes.

## Run locally
1. Download or clone this repository.
2. Open `index.html` in a modern browser.
3. No package installation or build step is required.

## Tech stack
- HTML5 for structure
- CSS3 for responsive styling
- Vanilla JavaScript for interactions and browser storage

## Project structure
- `index.html` — app layout and forms
- `style.css` — visual design and responsive layout
- `script.js` — task, time-block, metrics, and local persistence logic

## Current limitations
- Data is local to one browser and device.
- There is no sign-in, server database, or cross-device synchronization.
- Reflection notes are saved when the user selects **Save Reflection**.

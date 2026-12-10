# Study App

**Open the app: [drejk-r.github.io/Study-app](https://drejk-r.github.io/Study-app/)**

A study app for university courses. It works in any browser, on a computer or a phone. It started with Comparative Politics, and you can add any other subject with Claude's help.

## Disclaimer
I can't program. All of the code in this repository was written by Claude (Anthropic's AI). I was the director: I came up with the ideas and features, decided how it should look and work, and tested it.

*Neviem programovať. Celý kód napísal Claude (AI od Anthropic). Ja som bol „director“: vymýšľal som nápady a funkcie, rozhodoval o vzhľade a fungovaní a testoval som to.*

## What it does
- **Study log:** concept cards, each with a definition, an example and a "Remember it" hook. Mark a card as known by passing a short 3-question quiz.
- **Tests:** multiple-choice and true/false practice tests. Every wrong answer goes to *Missed in tests* with the right answer, and leaves once you get it right.
- **Mistakes drill:** a fresh test from your missed questions and the concepts you're still learning.
- **Stats:** mastery and accuracy by lecture, answers over the last 14 days, test score history and your most-missed questions.
- **Profiles:** everyone studying has their own progress. A profile can have a password.
- **Sync:** progress is saved online, so you can open the same link on another device and pick your profile.

## Add a subject
1. Click the subject name at the top left (the book icon on a phone) and choose **Download instructions for Claude**.
2. In a new chat with Claude, attach that file together with all your course materials (slides, readings, notes) and send it. You don't need to type anything.
3. Claude makes a `.json` file with concepts and practice tests. Upload it in the same window with **Upload subject file**.

Everyone using the app gets the new subject, and each profile keeps its own progress in it. To update a subject, attach its earlier `.json` file along with the new materials. [SUBJECTS.md](SUBJECTS.md) describes the file format.

## Run it yourself
- Open `index.html` in a browser. No install or build step.
- `python build.py` makes `dist/study-app.html`, the whole app in one file. Every [release](https://github.com/drejk-r/Study-app/releases) includes this file.
- Add `?offline` to the address to try things without touching the shared database.

## How it's built
Plain HTML, CSS and JavaScript, with no framework:
- `index.html`: the page
- `styles.css`: the look
- `app.js`: all the logic
- `data/`: the built-in Comparative Politics content

GitHub Pages serves the site, and every push to `main` goes live. Profiles, progress and uploaded subjects are stored in Firebase Firestore. Without a connection, the app keeps working and saves in the browser.

Passwords are a casual lock to keep friends out of each other's profiles, not real security.

## Versions
- **v1.2:** new Notes tab (only what you still need to learn, by lecture; print, download or copy), IQRM subject file, wider cards and bigger text on big screens, README disclaimer; fixes: uploaded subjects and their progress now sync between devices, the Sync button says why it can't sync, new address after the repo rename
- **v1.1:** more subjects (made by Claude from your materials), instructions file for Claude, new exam answer-sheet look with light and dark mode
- **v1.0:** Comparative Politics only

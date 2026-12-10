# Adding a subject

The built-in subject is Comparative Politics (`data/log.js`, `data/tests.js`). Any other subject is a JSON file uploaded in the app. It is shared with everyone through the database, and each profile keeps its own progress in it.

## Steps
1. In the app, click the subject name at the top left (the book icon on phones) and choose **Download instructions for Claude**. This saves `Instructions for Claude - study subject.md`.
2. In a new chat with Claude, attach that file together with all the materials for the subject (slides, readings, notes) and send it without typing anything. The file is the whole request: Claude starts right away without asking questions. **Copy them as text instead** gives the same instructions for pasting.
3. Claude returns a `.json` file. Choose **Upload subject file**, or **Paste JSON instead** if Claude replied with a code block.
4. The app checks the file. If something is wrong, it lists what to fix, and you can send that list back to Claude.

To update a subject, upload a new file with the same `name`. Keep every test id and every existing question where it is, and add new questions only at the end, because saved progress points at question positions. A file with the same name replaces the old one. The uploader or the owner profile can remove a subject. Removing it hides the subject for everyone and leaves progress data untouched.

## File format
The full prompt, with the format and the question-writing rules, is `SUBJECT_PROMPT` in `app.js`. In short:

```json
{
  "format": "study-subject", "version": 1,
  "name": "Microeconomics",
  "weeks": { "1": "Supply and demand", "2": "Elasticity" },
  "concepts": [
    { "week": 1, "title": "Law of demand", "definition": "…", "example": "…", "hook": "…",
      "quiz": [ { "q": "…?", "options": ["correct", "wrong", "wrong", "wrong"] } ] }
  ],
  "tests": [
    { "id": "diag", "title": "Diagnostic", "sub": "…", "type": "mc",
      "questions": [ { "week": 1, "q": "…?", "options": ["correct", "wrong", "wrong", "wrong"], "explain": "…" } ] },
    { "id": "tf1", "title": "True or false", "sub": "…", "type": "tf",
      "questions": [ { "week": 1, "lead": "…", "statements": [ { "text": "…", "isTrue": false, "correction": "…" } ] } ] }
  ]
}
```

- The correct option always comes first; the app shuffles the options.
- `concepts` is optional. When a subject has concepts, they show in the Study log for every profile.
- Definition, example and hook may use `<b>` and `<i>`. Every other tag is shown as plain text.
- The app limits a subject file to 900 KB.

`readSubject()` in `app.js` validates the file, and `buildSubject()` turns it into the app's `WEEKS`/`LOG`/`QZ`/`TESTS` shapes.

## Testing
Open the app with `?offline` (for example `http://localhost:8765/?offline`) to try a file without touching the shared database.

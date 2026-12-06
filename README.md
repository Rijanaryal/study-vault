# StudyVault v2

A personal, subject-separated study notes app using Node.js, Express and JSON file storage (no database).

## Included
- Separate libraries for IIT, Maths, Digital Logic, C Programming and Physics.
- Notes are filtered by subject; a note saved in one subject appears only there.
- Explicit **Save note** button and saved confirmation.
- Reopening a note restores its question and answer to their own separate editors.
- Search across note titles, questions and answers within the selected subject.
- Bold, italic, ordered/unordered lists, fraction and LaTeX insertion (MathJax).
- PDF attachments (20 MB limit).
- Dark/light theme, responsive mobile layout, custom StudyVault SV logo.
- Server-side JSON notes and PDF storage.

## Run locally (Windows PowerShell)
```powershell
npm install
$env:APP_PASSWORD="choose-your-own-strong-password"
$env:SESSION_SECRET="put-a-long-random-secret-here"
npm start
```
Open http://localhost:3000

For development, use `npm run dev`.

## Railway deployment
Create a Node service and set Variables:
- `APP_PASSWORD` = your own strong password
- `SESSION_SECRET` = a long random secret
- `DATA_DIR` = `/data`

Attach a Railway persistent Volume mounted at `/data`, then deploy. Without a persistent volume, uploaded PDFs and JSON notes may be lost when the service is redeployed or its filesystem is replaced.

## Data
Notes are stored in `DATA_DIR/notes.json`; uploaded PDFs are stored in `DATA_DIR/uploads`. Back up the data directory regularly. This lightweight JSON approach is intended for a personal/small single-user setup, not heavy multi-user concurrent editing.

## Security
Do not use the example secrets in production. Keep the app behind HTTPS and use a strong unique password. The login is a simple shared-password setup, not a multi-user account system.

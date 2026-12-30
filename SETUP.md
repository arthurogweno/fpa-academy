# SETUP: from this folder to an app on your phone

Everything here is free. Allow about 45 minutes the first time. You can stop after Part 1: the app works fully offline without Google sync.

| Part | What you get | Time |
| --- | --- | --- |
| 1. Run and check it on your laptop | The app at `http://localhost:5173` | 10 min |
| 2. Put it online and install it | A web address and an icon on your phone | 15 min |
| 3. Google sign-in and sync | Your progress backed up to your Google Drive and a readable Sheet | 15 min |
| 4. The weekly email | A summary every Sunday at 18:00 Nairobi time | 5 min |

---

## Part 1. Run and check it on your laptop

You need **Node.js 22** (free, from nodejs.org) and **Git**.

```bash
cd fpa-academy
npm install
npx playwright install chromium   # only needed for the end-to-end and performance tests
npm run dev                       # open http://localhost:5173
```

Before you trust a change, run the full check:

```bash
npm run test:all   # content check, unit tests, end-to-end tests, performance and accessibility check
```

`npm run check:content` recalculates every number in every lesson, answer, interview model answer and case, and fails on any mismatch.

## Part 2. Put it online and install it

The simplest free host is **GitHub Pages**. On a free GitHub account, Pages works only for **public** repositories. Nothing in this project is secret (there are no passwords or keys in the code), so a public repository is fine. If you'd rather keep it private, Cloudflare Pages is an alternative; check its current free plan.

1. Create an empty repository on github.com, for example `fpa-academy`, set to **Public**.
2. In this folder:
   ```bash
   git remote add origin https://github.com/<your-username>/fpa-academy.git
   git push -u origin main
   ```
3. On GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
4. The workflow in `.github/workflows/deploy.yml` runs the content check and unit tests, builds, and publishes. After a few minutes your app is at `https://<your-username>.github.io/fpa-academy/`.
5. **On your Android phone:** open that address in Chrome, then menu → **Add to Home screen** (or **Install app**). It opens full-screen and works offline after the first visit.
6. **Check performance yourself:** open the site in Chrome on your laptop → right-click → Inspect → **Lighthouse** → Mobile → Analyze. The build environment couldn't run Lighthouse itself; `node scripts/perf.mjs` is a close stand-in (same throttling and scoring curves) and scores 99–100, but trust the real Lighthouse report.

Every later `git push` to `main` republishes automatically.

## Part 3. Google sign-in and sync

The app syncs to **your own Google account only**: a hidden backup file in your Drive's app data folder, and a readable Sheet called **"FP&A Academy — Progress"**. The code refuses any account other than `aa.ogweno@gmail.com`. There's no server and no paid API.

### 3a. Create a Google Cloud project (free)

1. Go to **console.cloud.google.com**, sign in as aa.ogweno@gmail.com, and create a project called `FP&A Academy`.
2. **APIs & Services → Library**: enable **Google Drive API** and **Google Sheets API**.

### 3b. Configure the OAuth consent screen

1. **APIs & Services → OAuth consent screen** (also called **Google Auth Platform → Branding / Audience**).
2. User type: **External**. App name: `FP&A Academy`. Support and developer email: yours.
3. **Audience → Test users → Add users**: `aa.ogweno@gmail.com`.
4. Leave the publishing status on **Testing**.

What "Testing" means for you:
- Only listed test users can sign in. Google caps testing projects at 100 test users; you need one.
- Google says a test user's authorisation expires seven days after consent. Expect to approve access again about once a week when you tap **Sync Now**. Your data is never lost; it's on your device and in Drive.
- No Google verification review is needed while the app stays in Testing.

### 3c. Create the OAuth client ID

1. **APIs & Services → Credentials → Create credentials → OAuth client ID**.
2. Application type: **Web application**. Name: `FP&A Academy web`.
3. **Authorised JavaScript origins**: add every address you'll open the app from:
   - `https://<your-username>.github.io`
   - `http://localhost:5173` (for development)
4. No redirect URIs are needed (the app uses Google Identity Services' token client in the browser).
5. Copy the **Client ID** (it ends in `.apps.googleusercontent.com`). A client ID is not a secret, but don't commit it: you paste it into the app instead.

### 3d. Connect the app

1. Open the app → tap the **gear icon** (Settings) at the top of Today or Progress.
2. Paste the client ID into **Google OAuth client ID** → **Sign In and Sync** → choose aa.ogweno@gmail.com and allow access.
3. After the first sync, a Sheet called **"FP&A Academy — Progress"** appears in your Drive with tabs: Focus, Modules, Exams, Hours, Weak spots, Rubric and Journal.

Scopes the app asks for: `openid` and `email` (to check it's you), `drive.appdata` (the hidden backup file only) and `drive.file` (only files this app created, which means the Sheet). It can't see anything else in your Drive.

The app syncs at most once every 5 minutes, far below Drive and Sheets API limits for one person.

## Part 4. The weekly email

The email comes from a small Apps Script attached to your progress Sheet. It runs on Google's servers for free, so it arrives even if you don't open the app.

1. Open the **"FP&A Academy — Progress"** Sheet → **Extensions → Apps Script**.
2. Delete the sample code. Paste the contents of `apps-script/Code.gs`.
3. **Project Settings (gear icon) → Show "appsscript.json" manifest file in editor**. Open `appsscript.json` and replace it with the contents of `apps-script/appsscript.json`.
4. Save. In the function menu choose **sendWeeklyEmail → Run**. Google asks for permission (read this spreadsheet, send email as you, manage triggers, see your email address). Allow it. You'll get a preview email straight away.
5. Choose **installWeeklyTrigger → Run** once. From then on it runs every Sunday at about 18:00 Nairobi time (Apps Script runs time triggers within the hour you set, not at the exact minute).

What the email contains: hours vs your 10-hour target (and the four-week average), exams taken that week and whether they passed (80% for modules, 85% for phase exams), your three weakest topics, next week's focus module, and overall progress.

Quotas: consumer Gmail accounts can send to 100 recipients a day through Apps Script. This script sends one email a week, to you only, and stops with an error if it's ever run under another account.

To stop the email: Apps Script → **Triggers** (clock icon) → delete the trigger.

## Backups and moving devices

- **Settings (gear icon) → Export Backup** saves everything to a JSON file. **Import Backup** merges it back (newest version of each record wins).
- With sync on, a new device gets your progress on its first sync.
- Interview recordings stay on the device that made them and are never uploaded.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| "Access blocked: app has not completed verification" | Add aa.ogweno@gmail.com as a test user (3b). |
| "origin_mismatch" when signing in | Add the exact address you're using to Authorised JavaScript origins (3c), including `https://`. |
| Sync asks you to approve access again | Normal in Testing, about weekly. Approve it. |
| "Couldn't load this module" | You're offline and haven't opened that module on this device. Connect once. |
| No weekly email | Apps Script → Executions: check for errors. Make sure `installWeeklyTrigger` was run once. |
| The app looks old after an update | Close and reopen it; the service worker updates in the background. |

# Library Hub – Netlify setup

One site with four tabs: **Sign-in**, **Submit to PR** (notice board), **Checker**, **Calendar** (shared), **Volunteer log** (teens + adults together) and **Monthly export** (Excel).
All devices save to one shared record (Netlify Blobs – built in, nothing to set up).

## Deploy (about 10 minutes)

> Netlify's drag-and-drop box does **not** install the function's dependency, so use GitHub or the CLI.

**Option A – GitHub (easiest long-term)**
1. Create a new GitHub repo and upload everything in this folder (keep the folder structure).
2. Netlify → *Add new site → Import an existing project* → pick the repo. Leave build settings as they are (`netlify.toml` sets them).
3. That's it – no settings to add.

**Option B – CLI**
```
npm i -g netlify-cli
cd library-hub
npm install
netlify login
netlify init            # create & link a new site
netlify deploy --prod
```

## Using it
- There is no password. Everyone opens the site, types their name once (it's remembered on that device) and Bookie, the guide, takes it from there. Only share the link with your team.
- **Sign-in**: works as before. Each change uploads automatically; the same event can be opened on another device after a "Sync now".
- **Calendar**: anyone can add / edit / delete activities; changes appear on everyone's screen within ~30 seconds.
- **Volunteer log**: name, Teen/Adult, date, hours, activity.
- **Monthly export**: pick a month → *Download Excel* (needs internet).

## Good to know
- If two people edit the *same* sign-in event or calendar activity at the same moment, the last save wins.
- Offline? Changes are kept on the device and upload when it reconnects.
- Anyone with the link can edit and delete, so keep the link private.
- Netlify's free plan is plenty for this volume.

## Send the month straight to a Google Sheet (optional)
1. Create a Google Sheet. Open **Extensions → Apps Script**, delete the sample code and paste in `google-sheet-script.gs`. Save.
2. **Deploy → New deployment → Web app**. Set *Execute as*: **Me** and *Who has access*: **Anyone**. Deploy and approve the permissions (click *Advanced → Go to … (unsafe)* – it's your own script).
3. Copy the **Web app URL** (ends in `/exec`).
4. In GitHub, open `netlify/functions/api.mjs`, paste the URL between the quotes in `const SHEET_URL = "";` and commit. Netlify redeploys.
5. In the site: **Monthly export → Send to Google Sheet**. Each month creates tabs such as `Calendar 2026-11`; sending the same month again overwrites those tabs.

## What's new in this version
- Tabs run in order: **Submit to PR → Notice board → Sign-in → Checker → Calendar → Volunteer log → Monthly export**. "Start sign-in" on the notice board opens the sign-in page for that event.
- Bookie floats at the side of the screen, follows you down the sign-in steps and celebrates (confetti, a dance at the very end).
- The final sign-in step, **Send to Google Sheet**, adds that event to your sheet one event at a time (tabs: Activity reports, Financials, Attendance). Re-sending the same event replaces its rows. After you update `google-sheet-script.gs` in Apps Script, choose **Deploy → Manage deployments → Edit → New version** so the change goes live.
- Events posted to PR also appear on the **Calendar** automatically (date, time, ages, coordinator). On the notice board, **Edit** fixes mistakes and updates the calendar entry too.

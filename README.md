# TaskFlow

Personal task manager PWA — mobile-first, offline, no backend, no build step.

**Live:** https://ducva1209.github.io/taskflow/ · **User guide (VI):** [HUONG_DAN.md](HUONG_DAN.md)

## Features
- **Today**: date, progress bar, overdue / today / done / upcoming (7 days), one-tap complete with undo
- **Tasks**: title, notes, date, deadline + time, reminder, priority, category, status; edit, delete (undo), duplicate, reschedule
- **Calendar**: day / week / month, category & priority filters, 30-day deadline list
- **Inbox**: quick capture → convert to task; Android share-target → Inbox
- **All Tasks**: search, open / overdue / done / all tabs, filters
- **Settings**: category CRUD, JSON export/import (merge or replace), GitHub Gist sync, notifications
- **PWA**: installable, splash, standalone, offline (service worker), app shortcuts

## Stack
Vanilla JS (ES modules) + CSS. Data in `localStorage` (per-item `updatedAt` + tombstones so it can merge). Optional sync via a private GitHub Gist (user-supplied token, `gist` scope).

```
index.html          app shell
css/style.css       styles (mobile-first, desktop sidebar ≥900px)
js/app.js           views, editor, actions, reminders, sync orchestration
js/store.js         data store, merge, import/export, device settings
js/sync.js          GitHub Gist API
sw.js               service worker (stale-while-revalidate app shell)
manifest.webmanifest
tools/make_icons.py icon generator (Pillow)
```

## Develop
```bash
python -m http.server 5173
```
Open http://localhost:5173. **Bump `VERSION` in `sw.js` on every deploy** so clients pick up the new files.

## Deploy
Static files on GitHub Pages (branch `main`, root). Push to `main` → live in ~1 minute.

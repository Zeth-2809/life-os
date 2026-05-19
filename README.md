# Life OS — Personal Notebook App

A fully offline-capable personal life tracking app with daily planner, habits, finance, 3-year roadmap, growth tracker and journal.

---

## PART 1 — Deploy the PWA (installable on Android RIGHT NOW)

### Step 1 — Host on GitHub Pages (free, 5 minutes)

1. Go to https://github.com and create a free account if you don't have one
2. Click "New repository" → name it `life-os` → set to Public → click "Create repository"
3. On your computer, open Terminal and run:

```bash
cd life-os-pwa
git init
git add .
git commit -m "Life OS PWA"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/life-os.git
git push -u origin main
```

4. Go to your repo on GitHub → Settings → Pages → Source: Deploy from branch → Branch: main → Save
5. Your app will be live at: `https://YOUR_USERNAME.github.io/life-os/`

### Step 2 — Install on Android

1. Open Chrome on your Android phone
2. Go to your GitHub Pages URL
3. Tap the 3-dot menu (⋮) → "Add to Home screen" → "Add"
4. Life OS now appears on your home screen like a real app!
5. It works fully OFFLINE — no internet needed after first load

---

## PART 2 — Convert to real APK (using PWABuilder)

### Option A — PWABuilder (easiest, no coding needed)

1. Deploy the PWA to GitHub Pages first (Part 1)
2. Go to https://www.pwabuilder.com
3. Enter your GitHub Pages URL
4. Click "Start" → it will analyze your PWA
5. Click "Android" → "Download Package"
6. This downloads a `.apk` file you can sideload onto any Android device

### Option B — Bubblewrap (Google's official tool)

Requirements: Node.js 14+, Android Studio, Java 8+

```bash
npm install -g @bubblewrap/cli
bubblewrap init --manifest https://YOUR_USERNAME.github.io/life-os/manifest.json
bubblewrap build
```

This produces a signed `.apk` and `.aab` (for Google Play Store submission).

---

## PART 3 — Publish to Google Play Store

1. Complete Part 2 Option B to get a signed `.aab` file
2. Go to https://play.google.com/console — create developer account ($25 one-time fee)
3. Create new app → Upload your `.aab`
4. Fill in store listing, screenshots, privacy policy
5. Submit for review (usually 2–3 days)

---

## File structure

```
life-os-pwa/
├── index.html      — Main app shell
├── style.css       — All styles (mobile-first, dark mode)
├── app.js          — App logic, localStorage persistence, service worker registration
├── sw.js           — Service worker (offline caching)
├── manifest.json   — PWA manifest (makes it installable)
└── icons/
    ├── icon-192.png
    └── icon-512.png
```

---

## Features

- 6 sections: Today, Roadmap, Habits, Finance, Growth, Journal
- Time-blocked daily planner (7am–10pm)
- 3-year roadmap (2026 → 2027 → 2028)
- Habit grid with weekly tracking
- Finance starter milestones
- Year-over-year growth tracker
- Daily journal with persistence
- Google Calendar integration
- Full offline support via service worker
- Dark mode automatic
- All data saved locally (no account needed)
- Daily streak tracking
- Install banner on Android Chrome

---

## Customization

Edit `index.html` to change checklist items, time blocks, or goals.
Edit `style.css` to change colors — all colors use CSS variables at the top of the file.
Edit `app.js` to add new features or data fields.

The color palette variables in `style.css`:
- `--coral` (#D85A30) — primary/today
- `--purple` (#534AB7) — career/roadmap
- `--teal` (#1D9E75) — health/habits
- `--blue` (#185FA5) — finance
- `--amber` (#BA7517) — mental/journal
- `--pink` (#D4537E) — social

# Meridian — Geography Game & Study Atlas

Minimalist geography learning game and interactive atlas built with **React**, **TypeScript**, **Tailwind CSS**, **Vite**, **d3-geo**, and **Capacitor**.

## Features

- **World Quizzes:** World Capitals, Continent Maps, Major Cities, and National Flags.
- **India & District Quizzes:** Indian State Capitals, India States Map, and Districts for all 37 Indian States & Union Territories (754 districts, including Tamil Nadu zones).
- **Interactive Study Atlas:** Clickable World Map, India Map, and per-State District Maps with seamless drill-down navigation and button/pinch zoom.
- **Offline Ready:** Bundled SVG flags and GeoJSON boundaries, plus PWA support and an offline Capacitor Android APK export kit.

## Run Locally

```bash
npm install
npm run dev
```

Then open `http://localhost:3000`.

## Push to GitHub

1. Create a repository on GitHub (for example, `meridian`).
2. Inside this folder, initialize Git and push:

```bash
git init
git add .
git commit -m "Initial commit: Meridian geography app"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

### Updating GitHub After Future Changes

Whenever you download an updated `meridian-source-code.zip` after adding new features, extract it over your local repository folder (replacing updated files) and run:

```bash
git add .
git commit -m "Update Meridian features"
git push
```

## Build Offline Android APK

You can continue using the **Download Android APK Kit (.zip)** button in the app, or build directly from `meridian-android-apk-kit.zip`:

```bash
export ANDROID_HOME="$LOCALAPPDATA/Android/Sdk"
npm install && npx cap add android && npx cap sync android && cd android && ./gradlew assembleDebug
```

## Contributing & Open-Source License (GPL-3.0)

Contributions are welcome! See [CONTRIBUTING.md](./CONTRIBUTING.md) for guidelines on opening pull requests.

Meridian is free and open-source software licensed under the **GNU General Public License v3.0** ([LICENSE](./LICENSE)). Any modified or distributed version—including commercial redistribution—must also make its full corresponding source code available under the **GPL-3.0** license.

## Open-Source Data Attribution

- **World Map:** `world-atlas` (Natural Earth 1:110m, Public Domain)
- **India & District Boundaries:** DataMeet / `datta07/INDIAN-SHAPEFILES` (MIT License)
- **Map Projection:** `d3-geo` & `topojson-client` (BSD-3-Clause)
- **Country Flags:** `flag-icons` (MIT License)

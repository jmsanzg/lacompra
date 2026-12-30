# La Compra

A small, private shopping list for your phone. Built with **Vue 3**, **Vite**, **Nuxt UI** and **Tailwind CSS**, and installable as a PWA.

La Compra keeps everything on your device: no account, no server, no tracking. The same codebase ships as a web app/PWA and as a native Android app through Capacitor.

## Features

- **Two shopping tabs** — “To purchase” and “Purchased”. Ticking an item fades it out of one tab and adds it to the other, with an undo snackbar.
- **Fast line editing** — every item has an editable name, a quantity (default `1`) and a remove button. Press **Enter** while editing to create the next empty line, already focused.
- **Spanish grocery autocomplete** — the header plus button opens a compact add-item dialog with text, section and quantity. Typing suggests from a catalog of 800+ Spanish groceries; picking a suggestion fills the item name and its supermarket section. A section is never preselected. Add items one at a time with **Add and close**, or keep the dialog open with **Add and continue** to enter several in a row.
- **Supermarket grouping** — 16 default groups (fruit & vegetables, meat, cold cuts & sausages, fish, dairy, bakery, cleaning, pets…). Items can be moved between groups from the colour dot menu, and groups can be added, removed or restored in Configuration.
- **Configuration**
  - Language: English, Français, Deutsch, Español. The browser language is used automatically on first launch.
  - Six palettes: White, Crème, Sage, Sky, Dark, Midnight.
  - Show or hide quantities.
  - Manage groups and reset data.
- **PWA** — installable on the home screen on Android, iOS and desktop. Works offline after the first load.
- **Local-first** — list and settings are saved to `localStorage`, and persist between sessions.

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Vue 3 + TypeScript |
| Build | Vite 8 |
| UI | Nuxt UI 4 + Tailwind CSS 4 |
| i18n | vue-i18n |
| PWA | vite-plugin-pwa (Workbox) |
| Android | Capacitor 8 |
| Icons | Lucide via Iconify |

## Getting started

Requires **Node.js 22+** (the web build itself supports 20.19+).

```bash
npm install
npm run dev
```

Open the printed local URL. The dev server runs at `http://localhost:5173` by default.

### Build and preview

```bash
npm run build     # production build + type-check
npm run preview   # serve the built app locally
```

Other scripts:

```bash
npm run typecheck
npm run check:groceries   # validates the Spanish grocery catalog and classification
```

## Web app / PWA

Deploy the contents of `dist/` to any static host. After deploying over **HTTPS** (or opening `localhost` during development), it can be installed directly from the browser:

- **Android / Chrome** — open the browser menu and tap **Install app**, or use the install button inside **Configuration → Install app** when the browser offers it.
- **iPhone / iPad (Safari)** — tap **Share → Add to Home Screen**. The same steps are available in **Configuration → Install app**.
- **Desktop Chrome/Edge** — use the install icon in the address bar or the app’s install button.

The web app ships a web manifest, 192/512 px icons, a maskable icon, and a Workbox service worker that precaches the app shell. The Capacitor build does **not** register the service worker, because its assets are bundled inside the native app.

Every production build also emits `version.json`. When the app opens or returns to the foreground, it checks that file (bypassing caches). If a newer build is deployed, it clears the old service worker/caches and reloads into the new version. In development this check is skipped.

### GitHub Pages

The project also has a GitHub Pages build:

```bash
npm run deploy
```

This builds with the repository base path (`/lacompra/`), copies `dist/` to the `gh-pages` branch and adds `.nojekyll`. In the repository, set **Settings → Pages → Source** to the `gh-pages` branch / root folder. The site is then available at:

```text
https://<your-user>.github.io/lacompra/
```

The GitHub Pages base path is set in `vite.config.ts`. If the repository is renamed, update `/lacompra/` there before deploying again. A normal `npm run build` still targets the domain root for other static hosts.

## Android app (Capacitor)

The native wrapper lives in its own subdirectory, [`capacitor/`](./capacitor), so it does not interfere with the web build:

```
capacitor/
├── capacitor.config.ts   # appId, app name, webDir: ../dist
├── package.json          # Capacitor CLI + Android platform
├── assets/               # icon/splash source assets
└── android/              # generated Android Studio project
```

The app ID is `com.lacompra.app` and the display name is `La Compra`. If you need a different package name before publishing, change `appId` in `capacitor/capacitor.config.ts` and the Android `applicationId`/`namespace` in the native project (or regenerate the Android platform).

### Requirements

- Node.js 22+.
- Android Studio 2025.2.1+ or a compatible command-line environment with Android SDK 24+ and JDK 21. Android Studio bundles a suitable JDK.
- Optional for running on a phone: USB debugging enabled, or an Android emulator.

### First-time setup

```bash
npm install
npm run android:sync
```

`android:sync` builds the web app into `dist/`, then copies it into the Android project. The generated Android project is committed to the repository, so no extra generation step is needed after a clone.

### Daily workflow

```bash
# Build the web app and copy it into the Android project
npm run android:sync

# Open the native project in Android Studio
npm run android:open

# Build, sync and run on a connected device/emulator
npm run android:run

# Build a debug APK without Android Studio
JAVA_HOME=/path/to/jdk-21 ANDROID_HOME=/path/to/android-sdk npm run android:apk
```

Android Studio already knows where its bundled JDK and SDK are. For command-line builds, point `JAVA_HOME` at a JDK 21 and `ANDROID_HOME` at your Android SDK.

The debug APK is written to:

```
capacitor/android/app/build/outputs/apk/debug/app-debug.apk
```

Install it on a phone with:

```bash
adb install -r capacitor/android/app/build/outputs/apk/debug/app-debug.apk
```

### Icons and splash screens

The native icon and splash resources are generated from the sources in `capacitor/assets/`. Replace the source images and run:

```bash
npm run android:assets
```

The app icon is the same green basket used by the web app. Adaptive icons, round icons, light/dark splash screens and density variants are generated for Android.

### Native and web differences

- The web version keeps the PWA install card, manifest and service worker.
- The Android version hides the PWA install card and does not register the service worker.
- On Android, the hardware back button returns to **To purchase** from another tab and exits only from that tab. This uses the `@capacitor/app` plugin.
- Both versions share the same Vue code, translations, themes, groups and local-storage format. Data is stored in the WebView’s local storage on Android and is removed if the user clears the app’s data.
- The native app is fully self-contained: it does not need a server or a hosted copy of the site at runtime.

### Publishing to Google Play

Open `capacitor/android` in Android Studio and use **Build → Generate Signed Bundle / APK**. Create an upload keystore, generate a signed Android App Bundle (`.aab`) and upload it to the Google Play Console. Keep the signing key private and out of version control.

### Adding native features later

Install Capacitor plugins into the `lacompra-capacitor` workspace, for example:

```bash
npm install @capacitor/share @capacitor/local-notifications --workspace lacompra-capacitor
npm run android:sync
```

Because the workspace shares the root `node_modules`, the Vue app can import plugin APIs directly and Capacitor will discover them during sync. A home-screen widget would require a small native Kotlin/Glance component in `capacitor/android`.

## Data and privacy

Everything is stored under two `localStorage` keys:

- `lacompra:data:v1` — items and groups
- `lacompra:settings:v1` — language, palette and display preferences

There is no backend. Clearing the site data or using **Configuration → Reset all data** removes everything.

## Project structure

```
src/
├── App.vue                  # Shell, tabs, language sync
├── main.ts                  # Vue, Nuxt UI, i18n, service worker
├── assets/
│   ├── main.css             # Tailwind/Nuxt UI imports, app styles, motion
│   └── themes.css           # Six palette definitions
├── components/
│   ├── AddItemModal.vue     # Add item dialog + grocery suggestions
│   ├── AppHeader.vue
│   ├── AppSnackbar.vue      # Undo notifications
│   ├── BottomNav.vue
│   ├── EmptyState.vue
│   ├── GroupSection.vue     # Grouped list
│   ├── ItemRow.vue
│   ├── SettingsView.vue
│   └── ShoppingListView.vue
├── composables/
│   ├── useNativePlatform.ts # Detects the Capacitor build
│   ├── usePwaInstall.ts
│   ├── useSettings.ts
│   ├── useShoppingList.ts
│   └── useSnackbar.ts
├── data/
│   └── groceries.ts         # Spanish grocery catalog + suggestions
├── i18n/                    # en, fr, de, es messages
├── utils/
│   └── quantity.ts          # Quantity parsing and bounds
└── config.ts                # languages, themes, default groups

capacitor/
├── capacitor.config.ts      # appId, app name, webDir: ../dist
├── android/                 # Android Studio project
├── assets/                  # icon/splash source images
└── package.json             # Capacitor workspace package
```

## Notes for deployment

- Build output lives in `dist/`.
- `npm run build` targets the domain root. `npm run build:pages` targets GitHub Pages at `/lacompra/`; the Vite base, PWA manifest and Workbox fallback all follow that base.
- The manifest is generated at `dist/manifest.webmanifest`.

Made for calm grocery runs.

# Estudy — Final Setup & Android Guide

## 1. Live GitHub Cloud (`mdushman12/estudy-books`)
- **Public Repo**: `https://github.com/mdushman12/estudy-books` (`main` branch) ✅
- **Release Tag**: `books-v1` (`Estudy Books v1` published) ✅
- **Estudy Default Connection**: Pre-configured in `src/main.js` (`owner: 'mdushman12'`, `repo: 'estudy-books'`, `releaseTag: 'books-v1'`, `branch: 'main'`, zero hardcoded token). ✅
- **One quick manual step left on GitHub**:
  - Open `https://github.com/mdushman12/estudy-books/blob/main/books.json` → click **Edit (✏️)** → type `[]` → **Commit changes**. *(App safely handles an empty file too, but saving `[]` keeps the catalog clean JSON.)*

## 2. Admin vs Student Usage
- **Admin Phone (Only You):**
  1. Go to GitHub **Settings → Developer settings → Personal access tokens → Fine-grained tokens**.
  2. Choose **Only select repositories → `estudy-books`**, and set **Contents: Read and write**.
  3. Open Estudy → **Profile → GitHub Releases Cloud** → paste your token → **Save Cloud Config** → **Test Connection**.
  4. Toggle **Admin Publisher Mode ON**, open **Add PDF / Doc**, select any PDF (`< 2 GB`), keep **Publish to GitHub Cloud** checked, and tap **Publish to Cloud**.
- **Student Phones (Everyone Else):**
  - Leave **Admin Token (PAT)** blank — students only read `books.json` and download PDFs once to read offline with **3D page-flip animations**!

## 3. Android APK (Capacitor)
Capacitor (`@capacitor/core`, `@capacitor/android`, `@capacitor/cli`) and the native `android/` project are already installed and synced!
- **Debug APK Output**: `android/app/build/outputs/apk/debug/app-debug.apk`
- To rebuild after future web edits:
  ```bash
  npm run build
  npx cap sync android
  ./android/gradlew -p android assembleDebug
  ```
- For a Play Store / signed release APK, open `android/` in Android Studio (`npx cap open android`) and use **Build → Generate Signed Bundle / APK**.

## 4. Offline PWA (Web)
- `public/sw.js` and `public/manifest.json` are included and automatically registered on web builds (skipped inside native Android APK).

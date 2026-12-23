# StyleHub — Android APK Build Guide

This container does **not** include Java JDK or the Android SDK, so the compiled `.apk` binary cannot be generated directly inside this environment. A complete, **Android Studio–compatible Capacitor Android project** has been generated in `android/`.

## App Configuration
- **App Name:** `StyleHub`
- **Application ID / Package Name:** `com.stylehub.narmadapuram`
- **Web Output Folder:** `dist` (synced into `android/app/src/main/assets/public`)
- **Icon & Splash:** Custom obsidian (`#111111`) and champagne gold (`#C9A45C`) adaptive vector icon and splash screen configured in `android/app/src/main/res/`
- **Permissions:** `INTERNET` and `ACCESS_NETWORK_STATE` enabled in `android/app/src/main/AndroidManifest.xml`
- **Firebase Project:** `even-droplet-ntpdm` (Database ID: `ai-studio-stylehub-1c824a7f-832d-476f-be07-c75d7b5fe206`)

---

## Step-by-Step: Build the APK in Android Studio

1. **Export/Download the project** to your computer (or sync to GitHub and clone locally).
2. **Install dependencies & sync web assets** (if you make future web edits):
   ```bash
   npm install --legacy-peer-deps
   npm run cap:sync
   ```
3. **Open the Android project in Android Studio:**
   ```bash
   npm run cap:open
   ```
   *(Or launch Android Studio → **Open** → select the `android/` folder.)*
4. Wait for **Gradle Sync** to finish downloading dependencies.

### Option A — Quick Debug APK (for direct phone testing)
In Android Studio: **Build → Build Bundle(s) / APK(s) → Build APK(s)**  
*(Or from terminal inside `android/`: `./gradlew assembleDebug`)*

- **Debug APK Output Path:**
  `android/app/build/outputs/apk/debug/app-debug.apk`

### Option B — Signed Release APK (for distribution)
1. In Android Studio: **Build → Generate Signed Bundle / APK...**
2. Select **APK** → **Next**.
3. Create or select your **Key store** (`.jks`), enter keystore/key passwords, and choose alias.
4. Select **release** build variant → **Finish**.

- **Release APK Output Path:**
  `android/app/build/outputs/apk/release/app-release.apk`

---

## Important Firebase Auth Note for Android APK
- Firestore (`even-droplet-ntpdm`) works immediately over HTTPS inside the Capacitor WebView (`https://localhost`).
- **Google Sign-In inside an Android WebView:** Google restricts OAuth popups inside embedded WebViews on some Android devices. Before distributing the APK widely:
  1. Register `com.stylehub.narmadapuram` as an Android app in Firebase Console → **Project Settings** and add your **debug & release SHA-1** fingerprints.
  2. Download `google-services.json` and place it at `android/app/google-services.json` (`android/app/build.gradle` already auto-detects it!).
  3. Under Firebase Console → **Authentication → Settings → Authorized domains**, ensure `localhost` is listed (and for production Google Sign-In on Android, consider adding `@capacitor-firebase/authentication` for native Google Sign-In prompts).

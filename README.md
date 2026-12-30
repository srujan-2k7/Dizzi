<p align="center">
  <img src="logo.png" alt="Dizzi" width="160" />
</p>

<h1 align="center">Dizzi</h1>

<p align="center">
  A calm daily journal and thought vault for Android, with a quiet black cat keeping watch over your words.
</p>

<p align="center">
  <a href="https://github.com/srujan-2k7/Dizzi/releases/tag/v1.0.2"><strong>Download Dizzi v1.0.2</strong></a>
</p>

## Screenshots

<p align="center">
  <img src="screenshots/home.png" alt="Dizzi home with the Monday timeline" width="260" />
  <img src="screenshots/vault.png" alt="Dizzi vault with recent entries first" width="260" />
  <img src="screenshots/reflect.png" alt="Dizzi bringing back an old idea to reflect on" width="260" />
</p>

<p align="center">
  <img src="screenshots/capture.png" alt="Writing a new idea in Dizzi" width="195" />
  <img src="screenshots/calendar.png" alt="Dizzi calendar marked with soft round dots" width="195" />
  <img src="screenshots/widgets.png" alt="Dizzi daily quote and record idea widgets" width="195" />
  <img src="screenshots/settings-dark.png" alt="Dizzi settings in the charcoal theme" width="195" />
</p>

## What Dizzi is

Dizzi is a small offline journal made for capturing a thought before it slips away. Ideas, thoughts, quotes and journal entries live together in one quiet vault on your phone. Nothing needs an account and nothing leaves the device.

## Features

• Capture an Idea, a Thought, a Quote or a Journal entry, with text, a picture and your voice together in one entry

• Reflect on what you wrote, with gentle prompts that bring older entries back at the right moment

• A calendar marked with soft round dots, so busy days and quiet days are easy to see at a glance

• A Vault that shows recent entries first, with sorting and filtering when you want to find something specific

• A daily quote widget and a record idea widget for your home screen, ready before you even open the app

• Gentle notifications that nudge you to write, without noise

• Fully offline, with every entry stored locally on your device

• Two calm themes, milk white for the day and charcoal for the night

• Subtle haptics on the actions that matter, and a quiet splash screen when the app opens

## Download

Get the Android app from the [v1.0.2 release](https://github.com/srujan-2k7/Dizzi/releases/tag/v1.0.2) and install the APK on your phone. Dizzi works fully offline after that.

## How it is built

The interface is written in React and TypeScript. On Android it runs inside a small Java WebView shell that also handles the home screen widgets, notifications, haptics and voice recording. The web source lives in `src/`, and the Android shell lives in `android/`.

## Building from source

You will need Node.js for the interface, plus JDK 17 and the Android SDK with build tools 34 for the APK.

```bash
npm install
npm run build
bash android/build-apk.sh
```

The web build writes to `dist/`. The Android script copies that output into `android/app/src/main/assets/www/` at build time, so the built web bundle is not committed to this repository. If no signing keystore is present, the script creates a local debug keystore for you. That keystore stays on your machine and is never committed.

## Privacy

Dizzi has no account, no feed and no cloud. Your entries, pictures and voice notes stay in local storage on your device.

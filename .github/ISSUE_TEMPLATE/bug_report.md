---
name: Bug report
about: No camera, a crash, a hang or wrong output under stuntcam
title: ""
labels: bug
---

<!-- SPDX-License-Identifier: Apache-2.0 -->
<!--
Before filing, check https://stuntcam.dev/docs/troubleshooting/ for the common cases.

Please include the doctor and status output below: without it we can't tell what went wrong. Remove anything private
(paths, bundle ids) if you need to, but keep the rest as printed.
-->

### What happened

<!-- What you did, what you expected, and what happened instead. Exact error lines help. -->

**Expected:**

**Actual:**

**Steps to reproduce:**

1.
2.

### Your setup

- stuntcam version (`stuntcam version`):
- Xcode (`xcodebuild -version`, both lines):
- Simulator runtime and device (e.g. iOS 27.0 (24A434), iPhone 17 Pro):
- Mac (Apple silicon model) and macOS version:
- How the simulator was armed: <!-- boot mode (`stuntcam up` booted it, or `up --reboot`) / launchd mode (`up` on a running simulator, `--mode launchd`) / `stuntcam exec` / the GitHub Action / other -->
- How the app was launched: <!-- Xcode ⌘R / ⌘U / `xcodebuild test` / `expo run:ios` / `flutter run` / `simctl launch` / Detox / Maestro / other -->
- Your app and its camera library: <!-- e.g. native with AVFoundation, React Native with VisionCamera 5.x, Expo with expo-camera, Flutter with camera or mobile_scanner, and the version -->

### `stuntcam doctor --json`

<!-- Run with the simulator still booted. -->

```
paste here
```

### `stuntcam status --json`

```json
paste here
```

### `stuntcam sentinel ls` (if `status` lists your app as latched)

```
paste here
```

### Anything else

<!-- Logs (`stuntcam up --log` writes them under ~/Library/Application Support/stuntcam/logs/), crash reports, or a small
project that reproduces it. -->

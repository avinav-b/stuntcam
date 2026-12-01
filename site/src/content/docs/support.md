---
title: "What’s tested"
description: "The Xcode builds, iOS Simulator runtimes, Macs and camera libraries stuntcam has been measured on, what doesn't match a real iPhone yet, and how to report a problem."
lead: "Everything listed as verified was tested on the version named. On anything else, stuntcam fails safe: your app gets the plain Simulator with no camera, never a crash."
---

## Verified

| | Verified |
|---|---|
| Xcode | 27.0, 27.1, 27.2 |
| iOS runtimes, fully tested | 26.3.1, 27.0 |
| iOS runtimes, partly tested | 27.2, 17.5: the self-test and every kind of app; Xcode Run and UI tests not yet |
| CI | GitHub’s `xcode-27` runner, with the stuntcam GitHub Action |
| Detox, Maestro | Not run yet: both launch apps the same way as the tested setups |
| Mac | Apple silicon; Intel Macs are untested |
| macOS | 26.6 |

On Xcode 27.0, Run (⌘R), tests (⌘U) and `xcodebuild test` were all checked. On 27.1 and 27.2, tests through `xcodebuild test` were checked; Run (⌘R) not yet.

## Camera libraries

stuntcam works below AVFoundation, so any camera library built on it gets the camera. The tests run one app of each kind: plain AVFoundation (Swift and Objective-C), VisionCamera 5 (React Native), expo-camera (Expo), and Flutter’s `camera` and `mobile_scanner`.

- Expo Go is untested; use a development build.
- Flutter’s `camera` plugin shows the picture 90° off in landscape.
- Detox needs launchd mode: [Tests and CI](/docs/ci/#detox).
- VisionCamera 4 leaves its camera code out of simulator builds. Use VisionCamera 5.

## The webcam

Tested with a MacBook Pro’s built-in camera: 30 fps with no dropped frames, about 70 ms from the camera to the app, and up to three simulators sharing one camera. External cameras and Continuity Camera haven’t been tested yet.

## What doesn’t match a real iPhone yet

| Feature | Status |
|---|---|
| 4K at 60 fps | Records at about 16 to 32 fps; 1080p60 keeps its rate |
| Zoom | Accepted, but the picture doesn’t zoom |
| Focus lock | Focus can’t be locked |
| Flash | Never fires |
| 720p, Live Photo, depth data, bracketed capture, MultiCam | Reported as unavailable, as on a device without them |
| Two different webcams for front and back | Not yet: one camera feeds both |

## Outside what’s verified

- **Another iOS runtime** (iOS 18, a beta, an unlisted point release). `stuntcam up` runs its self-test there first and only turns the camera on if it passes.
- **Another Xcode version.** If apps print `restore rules unverified for Xcode <build>`, the camera should still work, but the debugger and console under that Xcode haven’t been checked. After switching Xcode, run `stuntcam up` again.
- **A crash in one app.** If stuntcam crashes or hangs twice in an app, it turns itself off there. `stuntcam sentinel ls` shows why.

## Reporting a problem

[Open an issue](https://github.com/avinav-b/stuntcam/issues/new/choose) with `stuntcam doctor --json` and `stuntcam status --json`, your Xcode and iOS versions, how you launched the app, and the camera library you use. The bug report template asks for each of these.

stuntcam has one maintainer and no paid support, so help is best effort. New iOS and Xcode versions are tested as Apple releases them.

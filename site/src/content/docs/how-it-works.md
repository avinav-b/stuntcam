---
title: "How it works"
description: "How stuntcam gives the iOS Simulator a camera underneath Apple's own AVFoundation, and how it fails safe."
lead: "stuntcam works one layer below AVFoundation. Your app and its camera library talk to Apple’s real AVFoundation, and stuntcam supplies the camera underneath it."
---

## The stack

On an iPhone, your app asks AVFoundation (Apple’s code) for frames, and AVFoundation asks the camera hardware. The Simulator has no camera, so AVFoundation has nothing to ask. stuntcam keeps the same stack and fills in the bottom of it:

```text
Your app + any camera library          unchanged
  │
Apple’s AVFoundation                   Apple’s code, unchanged
  │
  │
stuntcam                               the camera: frames, photos, video, audio
```

So your app’s camera code behaves as it does on a phone, because it talks to Apple’s real AVFoundation. Most other simulator camera tools replace AVFoundation with an imitation instead, and that is where behaviour starts to differ: errors, formats, timing.

## What stuntcam provides

- **Preview and frames** at the frame rate your app asks for, from the back wide, ultra-wide, telephoto and front cameras.
- **Photos** in JPEG or HEIC, with EXIF.
- **Video** in 1080p or 4K, with a generated audio tone as the sound.
- **The picture:** a built-in test scene, your image or video, a QR code of any text, or your Mac’s webcam, switched live with `stuntcam source`.

## Turning the camera on

`stuntcam up` turns the camera on in one of two ways, depending on the simulator:

- **A booted simulator** gets the camera for every app launched from then on, with no reboot. Xcode’s Run (⌘R) and Xcode tests aren’t included.
- **A shut-down simulator** is booted with the camera on, so every app gets it, Xcode’s Run and tests too, until the simulator shuts down. `up --reboot` does the same for a simulator that is already running.

`stuntcam down` turns it off for new launches, with no reboot. Nothing is installed into your app or your project, and device builds never load stuntcam.

## How it fails safe

- **A self-test first.** The first time you use an iOS runtime, `up` tests every camera path on a hidden simulator. If the test fails, the camera stays off.
- **A check when the app opens the camera.** If something isn’t as expected, your app gets the plain Simulator, with no camera, rather than a crash.
- **It steps aside after crashes.** If stuntcam crashes or hangs twice in an app, it turns itself off for that app until you clear it with `stuntcam sentinel clear`, upgrade stuntcam, or 24 hours pass.
- **No sudo, no network.** stuntcam’s files live in `~/Library/Application Support/stuntcam`. The one exception is `stuntcam service install`, which adds a login item; `service uninstall` removes it.

---
title: "Troubleshooting"
description: "Fix a black camera preview or a missing camera in the iOS Simulator with stuntcam: Xcode Run, restarted simulators, Detox, the webcam and more."
lead: "Start with stuntcam doctor: it checks your setup and every booted simulator, and names what’s wrong. Then stuntcam status shows what each simulator is doing."
---

## No camera, or a black preview

| What you see | Fix |
|---|---|
| `status` says **booted-unarmed** | Run `stuntcam up`, or `stuntcam up --reboot` if you use Xcode’s Run (⌘R) |
| `status` says **launchd**, and you used ⌘R | ⌘R needs the simulator booted with the camera on: `stuntcam up --reboot` |
| The simulator restarted since `up` (a Mac restart, Xcode or Simulator.app booted it) | Run `stuntcam up` again, with `--reboot` for ⌘R |
| `status` lists your app as **latched** | stuntcam crashed or hung twice in that app, so it turned itself off there. `stuntcam sentinel ls` shows why, and `stuntcam sentinel clear --bundle <id>` turns it back on. Please report what `sentinel ls` shows |
| `up` said **not arming: the canary failed** | The self-test failed: stuntcam doesn’t work on this iOS runtime yet. Try another runtime, or run `stuntcam verify --fresh` to test again |
| Your app is launched by Detox or another tool that injects its own libraries | Use launchd mode and give the tool `eval "$(stuntcam env)"`: see [Detox](/docs/ci/#detox) |
| `stuntcam exec` ran your tests but says no app used the camera | Give the destination by id, `-destination 'platform=iOS Simulator,id=<UDID>'`, not by `name=` |
| Another tool’s library stopped loading after `up` | Add it back with `stuntcam chain add <path to that library>` |

To see why an app got no camera, turn on the log with `stuntcam up --log`; it is written under `~/Library/Application Support/stuntcam/logs/`.

## The first `stuntcam up` takes a minute

The first time you use an iOS runtime, `up` runs a self-test on a hidden simulator, which takes 30 to 90 seconds. The result is saved, so later runs skip it.

## The self-test says inconclusive

The Mac was too busy to finish the self-test in time. `up` turns the camera on anyway, with a warning, and tests again next time. If it keeps happening, run `stuntcam verify --fresh` when the Mac is less busy.

## Video records at a lower frame rate

4K at 60 fps records at about 16 to 32 fps. Other formats keep their frame rate, though a very busy Mac can drop a few frames.

## The webcam

| What you see | Fix |
|---|---|
| `source webcam` says camera access is denied, or the picture says **webcam offline: helper denied** | Turn on Stuntcam Camera in System Settings › Privacy & Security › Camera, then run `stuntcam source webcam` again. Over ssh or in CI nobody can answer the prompt: use `video:` there |
| **webcam offline: helper not running** | The webcam turns off after 10 minutes unused, or when you switch to another source or run `stuntcam down`. Run `stuntcam source webcam` again |
| **webcam offline: no fresh frames from the helper** | The camera was unplugged or another app took it. Plug it back in or quit the other app; if the picture doesn’t come back, run `stuntcam source webcam` again |
| **update stuntcam** | Two different versions of stuntcam are running. Run `stuntcam source webcam` from the one you use, then `stuntcam up` and relaunch the app |

## A camera feature doesn’t work

Some features don’t match a real iPhone yet: zoom is accepted but the picture doesn’t zoom, focus can’t be locked, and there is no 720p, Live Photo or depth data. Your app sees missing features as unavailable, as on an iPhone without them. Expo Go is untested, and Flutter’s `camera` plugin shows the picture 90° off in landscape. The full list: [What’s tested](/docs/support/#what-doesnt-match-a-real-iphone-yet).

## Apple’s AVCam sample crashes when you take a photo

The sample tries to save a Live Photo even though Live Photo is unavailable, and AVFoundation stops it. Turn off the sample’s Live Photo toggle, above the preview.

## UI tests with Address Sanitizer hang

Sanitizer UI tests can’t get the camera: a simulator booted with the camera on makes them hang, and on any other simulator they run without a camera. Run sanitizer UI tests on a simulator without the camera on, and keep your camera UI tests to runs without sanitizers.

## In CI and UI tests

[Tests and CI](/docs/ci/) shows the setup.

| What you see | Fix |
|---|---|
| `up` says **booted, but not ready in 300 s** on a simulator you just created | A new simulator’s first boot is slow on hosted runners. Boot it once first (`xcrun simctl bootstatus <udid> -b`, then `xcrun simctl shutdown <udid>`) and run `up` again. The GitHub Action does this for a simulator it creates |
| `up` says **the armed boot did not bring SpringBoard up in 60 s** and uses launchd mode instead | Normal on a slow runner. UI tests run through `stuntcam exec` still get the camera; for unit tests that need it, try `up --reboot` again |
| `Stuntcam.source` throws **this simulator isn’t armed** | Run the tests through `stuntcam exec -- xcodebuild test …`, on a simulator with the camera on |
| `Stuntcam.source` throws **the simulator can’t read that file** | Use a file from your test bundle, by its full path. Files in `~/Documents`, `~/Desktop`, `~/Downloads` or iCloud Drive don’t work there |
| `stuntcam source` says **rebooted without stuntcam since `up`** | Xcode, Simulator.app or a restart rebooted the simulator without the camera: run `stuntcam up --reboot`. Before stuntcam 1.3.0 this could also appear by mistake right after a build: upgrade |

## Turning stuntcam off

- **One launch:** set `SIMCAM=0` in the app’s environment (an Xcode scheme variable, or `SIMCTL_CHILD_SIMCAM=0` for `xcrun simctl launch`).
- **A simulator:** `stuntcam down`. Apps already running keep the camera until they quit.
- **Turning the camera on automatically at boot** (`service install`): `stuntcam service uninstall`.

## Reporting a problem

[Open an issue](https://github.com/avinav-b/stuntcam/issues/new/choose) with `stuntcam doctor --json` and `stuntcam status --json`, your Xcode and iOS versions, how you launched the app, and the camera library you use. The bug report template asks for each of these.

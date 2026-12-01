---
title: "Quick start"
description: "Turn on a camera in the iOS Simulator with one command, then run your Xcode, React Native, Expo or Flutter app as usual."
lead: "stuntcam gives the iOS Simulator a working camera. Turn it on with one command, then run your app the way you always do. Your code doesn’t change."
---

With a simulator booted, turn its camera on:

```sh
npx stuntcam up
```

Then run your app the way you always do. The steps for each stack follow.

## What you need

| | |
|---|---|
| Mac | Apple silicon |
| Xcode | 27 |
| Simulator runtime | iOS 17.5 to 27.2 |
| Node.js | for `npx` |

It works with native apps (Swift and Objective-C), React Native, Expo and Flutter, whatever camera library they use: VisionCamera, expo-camera, and Flutter’s `camera` and `mobile_scanner` are a few examples. Anything built on Apple’s AVFoundation gets the camera.

## React Native and Expo

Turn on the camera in the booted simulator:

```sh
npx stuntcam up
```

The first `up` on each iOS runtime takes about a minute for a self-test. Then run your app:

```sh
npx expo run:ios
```

Or `npx react-native run-ios`. Use a development build; Expo Go isn’t tested. One known exception: VisionCamera 4 leaves its camera code out of simulator builds, so use VisionCamera 5.

## Xcode

For Xcode’s Run (⌘R) and Xcode tests, the simulator has to boot with the camera on:

```sh
# the simulator is shut down: boot it with the camera on
npx stuntcam up --udid "$SIM"

# the simulator is already booted: reboot it with the camera on
npx stuntcam up --reboot
```

`SIM` is the simulator’s id: `xcrun simctl list devices` lists them. Then press ⌘R as usual. This lasts until the simulator shuts down: after a Mac restart, an Erase or quitting the simulators, run `stuntcam up` again.

## Flutter

```sh
npx stuntcam up
flutter run
```

Camera and scanner plugins work as they are. One known gap: Flutter’s `camera` plugin shows the picture 90° off in landscape; portrait is right.

## UI tests and CI

```sh
npx stuntcam up --udid "$SIM" --grant com.example.app
npx stuntcam exec -- xcodebuild test -scheme MyApp \
  -destination "platform=iOS Simulator,id=$SIM"
```

`--grant` allows the camera and microphone for that app, so no permission alert stops the test. Give the destination by `id=`, not `name=`. `exec` passes your command’s exit code through. GitHub Actions, Detox and Maestro: [Tests and CI](/docs/ci/).

## Change the picture

The camera starts on a built-in test scene with a QR code and an EAN-13 barcode in it. Switch it at any time; running apps pick up the new picture within a second.

```sh
npx stuntcam source image:/path/photo.png
npx stuntcam source video:/path/clip.mov
npx stuntcam source qr:'https://example.com/pay?id=42'
npx stuntcam source webcam
npx stuntcam source scene
```

Every source and its options: [Picture sources](/docs/picture-sources/).

## Check it and turn it off

```sh
npx stuntcam status   # what each simulator is doing
npx stuntcam doctor   # why there is no camera, if there isn't
npx stuntcam down     # turn it off, with no reboot
```

After `down`, apps launched from then on get the plain Simulator, with no camera. Apps already running keep the camera until they quit.

## The two modes

`stuntcam up` picks the mode from the simulator’s state and says which one it used.

| Mode | When | Reaches |
|---|---|---|
| launchd | the simulator is booted (the default there) | apps launched after `up`; not Xcode Run or Xcode tests |
| boot | the simulator is shut down, or you pass `--reboot` | every app, Xcode Run and tests too, until it shuts down |

## What it changes on your Mac

- **Simulator only.** Nothing is added to your app, and builds for a real iPhone never include stuntcam.
- **One folder.** Its files live in `~/Library/Application Support/stuntcam`. The one exception is `stuntcam service install`, which adds a login item; `service uninstall` removes it.
- **No sudo, no network.** It never asks for admin rights and sends nothing anywhere.

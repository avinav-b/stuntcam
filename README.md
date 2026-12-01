<p align="center">
  <a href="https://stuntcam.dev">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="docs/logo-dark.svg">
      <img src="docs/logo-light.svg" alt="stuntcam" width="340">
    </picture>
  </a>
</p>

<p align="center">
  <b>A working camera for the iOS Simulator.</b><br>
  Your app’s camera code runs unchanged: preview, photos, video and QR scanning.
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/stuntcam"><img src="https://img.shields.io/npm/v/stuntcam?color=1f4bff&label=npm" alt="npm version"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-Apache--2.0-1f4bff" alt="License: Apache-2.0"></a>
  <a href="https://github.com/avinav-b/stuntcam/actions/workflows/checks.yml"><img src="https://github.com/avinav-b/stuntcam/actions/workflows/checks.yml/badge.svg" alt="Checks"></a>
</p>

<p align="center">
  <a href="https://stuntcam.dev">Website</a> ·
  <a href="https://stuntcam.dev/docs/">Docs</a> ·
  <a href="https://stuntcam.dev/docs/ci/">Tests and CI</a> ·
  <a href="https://stuntcam.dev/docs/agents/">AI agents</a> ·
  <a href="https://stuntcam.dev/docs/troubleshooting/">Troubleshooting</a>
</p>

<p align="center">
  <img src="docs/demo.webp" width="360" alt="A terminal runs npx stuntcam source video:cat.mov, image:cafe.jpg and qr:stuntcam.dev, and the iOS Simulator next to it switches its camera to each">
</p>

## Quick start

With a simulator booted, turn its camera on:

```sh
npx stuntcam up
```

Then run your app the way you always do. `npx stuntcam down` turns it off again.

| Your app | Run it with |
|---|---|
| React Native or Expo | `npx expo run:ios` or `npx react-native run-ios` |
| Flutter | `flutter run` |
| Xcode | `npx stuntcam up --reboot` first, then ⌘R |
| UI tests | `npx stuntcam exec -- xcodebuild test …` |

Needs an Apple silicon Mac, Xcode 27 and an iOS 17.5 to 27.2 simulator runtime. Works with native (Swift, Objective-C), React Native, Expo and Flutter apps, whatever camera library they use. Nothing changes in your app, and builds for a real iPhone never include stuntcam.

The first `up` on each iOS runtime takes about a minute while it runs a self-test.

## What your app gets

- **Live preview** from the back wide, ultra-wide, telephoto and front cameras
- **Photos** in JPEG and HEIC, with EXIF
- **Video with audio**, in 1080p and 4K
- **QR and EAN-13 scanning**, with the exact text of the code
- **Any picture you choose:** an image or video file, a QR code of any text, or your Mac’s webcam
- **Live switching:** change the picture while your app runs, with no relaunch
- **UI tests and CI:** a GitHub Action, and a new picture from inside a UI test
- **Many simulators at once**, each with its own picture, so several agents or test runs can work side by side

## Change the picture

```sh
npx stuntcam source image:$HOME/Desktop/receipt.jpg
npx stuntcam source video:$HOME/Movies/checkout.mov
npx stuntcam source qr:'https://example.com/pay?id=42'
npx stuntcam source webcam
```

Running apps switch within a second. More in [Picture sources](https://stuntcam.dev/docs/picture-sources/).

## Tests and CI

On GitHub Actions, the stuntcam action turns on the camera in the booted simulator, or creates one:

```yaml
- uses: avinav-b/stuntcam@v1.3.2
  id: stuntcam
- run: >
    stuntcam exec -- xcodebuild test -scheme MyAppUITests
    -destination "platform=iOS Simulator,id=${{ steps.stuntcam.outputs.udid }}"
```

XCUITest, Detox and Maestro, and switching the picture mid-test: [Tests and CI](https://stuntcam.dev/docs/ci/).

## AI coding agents

The stuntcam skill teaches coding agents to turn the camera on, script what it sees and check that the app used it.

| Agent | Install |
|---|---|
| Claude Code | `/plugin install stuntcam --marketplace avinav-b/stuntcam` |
| Codex, Cursor and others | `npx skills add avinav-b/stuntcam` |

## No camera?

```sh
npx stuntcam doctor
```

It checks your setup and every booted simulator, and names what’s wrong. The common fixes are in [Troubleshooting](https://stuntcam.dev/docs/troubleshooting/).

## Limits

4K at 60 fps records at about 16 to 32 fps. Zoom doesn’t change the picture, flash never fires, and there is no 720p, Live Photo or depth data. VisionCamera 4 leaves its camera code out of simulator builds, so use VisionCamera 5. Flutter’s `camera` plugin shows the picture 90° off in landscape. The full list: [What’s tested](https://stuntcam.dev/docs/support/).

## License

[Apache-2.0](LICENSE). stuntcam is not affiliated with Apple.

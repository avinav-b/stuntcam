---
name: stuntcam
description: Use when an iOS app's camera must work in the iOS Simulator (preview, photos, video, QR or barcode scanning), including in UI tests and CI, or the Simulator shows no camera or a black preview.
---

# stuntcam

Gives the iOS Simulator a camera. App code is unchanged; never mock the camera.
Works with native, React Native, Expo and Flutter apps, whatever camera library
they use (except VisionCamera 4: use 5). Needs Apple silicon, Xcode 27, an iOS
17.5–27.2 runtime and Node.js.

## Start

1. Boot the simulator, install the app.
2. `npx stuntcam up --udid <UDID> --grant <bundle id>`
   - First run on a runtime: 30–90 s self-test. Not hung.
   - `--grant`: camera + mic allowed, no alert. Quits the app if running.
   - Launchd mode: apps launched after this get the camera (`simctl launch`,
     `expo run:ios`, `react-native run-ios`, `flutter run`). Xcode ⌘R needs
     `--reboot`; `xcodebuild test` needs `exec` (below).
3. Launch the app.
4. `npx stuntcam status --json`: `Mode` must be `boot` or `launchd`.

UDIDs: `xcrun simctl list devices booted`.

## Picture (live, no relaunch)

`npx stuntcam source <src>`, `<src>` one of:
- `scene`: default; has a QR code and an EAN-13 barcode
- `image:/path/photo.png`, `video:/path/clip.mov`
- `qr:'<text>'`: scanners report exactly `<text>`
- `webcam`: Mac camera; needs a person to allow access

Add `--udid` if several simulators are booted.

## Verify

- `npx stuntcam trace <bundle id> [--json]`: the app's recent camera calls
- `xcrun simctl io <UDID> screenshot shot.png`

## UI tests

```sh
npx stuntcam up --udid "$SIM" --grant <bundle id>
npx stuntcam exec -- xcodebuild test -scheme <scheme> -destination "platform=iOS Simulator,id=$SIM"
```

Use `id=`, not `name=`. `exec` returns the command's exit code.

New picture mid-test (XCUITest): copy
[Stuntcam.swift](https://github.com/avinav-b/stuntcam/blob/main/packaging/xcuitest/Stuntcam.swift)
into the UI-test target, then `try Stuntcam.source("qr:<text>")` (or `scene`,
`image:<absolute path>`, `video:<absolute path>`) inside the test. Running apps
switch within a second. Files must be readable by the simulator: put them in the
test bundle, not `~/Documents`.

## GitHub Actions

```yaml
runs-on: xcode-27   # Apple silicon, Xcode 27
steps:
  - uses: actions/checkout@v7
  - uses: avinav-b/stuntcam@v1.3.2
    id: stuntcam
    with: { grant: <bundle id> }
  - run: >
      stuntcam exec -- xcodebuild test -scheme <scheme>
      -destination "platform=iOS Simulator,id=${{ steps.stuntcam.outputs.udid }}"
```

Turns on the camera in the booted simulator, or creates and boots one; `stuntcam` is then on `PATH` (call it
without `npx`). Useful inputs: `grant`, `mode`, `udid`, `args` (all inputs:
https://github.com/avinav-b/stuntcam/blob/main/docs/CI.md). On a slow runner
it may end up in launchd mode; UI tests through `exec` still get the camera.

## Tools that inject libraries (Detox)

`npx stuntcam up --mode launchd --udid <UDID>`, then run the tool after
`eval "$(npx stuntcam env --udid <UDID>)"`. Shut down a boot-mode simulator first.
Point Detox at that simulator (`device: { id: "<UDID>" }`). Switch the picture
from a test with `execFileSync('npx', ['stuntcam', 'source', '--udid', UDID, spec])`.

## Maestro

`npx stuntcam up` (either mode). Flows can't run shell commands: run
`npx stuntcam source …` between `maestro test` runs.

## No camera

`npx stuntcam doctor --json`; its `checks` name the problem.
- After ⌘R: `up --reboot`
- After a simulator restart: `up` again
- Tests didn't use it: `id=` destination
- App latched (2 crashes): `sentinel ls`, then `sentinel clear --bundle <bundle id>`

## Limits

4K60 records at 16–32 fps. Zoom doesn't change the picture. No 720p, Live Photo,
depth, focus lock or flash. Flutter `camera` plugin: picture 90° off in landscape.
Expo Go untested.

Off: `npx stuntcam down` (no reboot). All flags: https://github.com/avinav-b/stuntcam/blob/main/cli/README.md

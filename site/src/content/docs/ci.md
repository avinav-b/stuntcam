---
title: "Tests and CI"
description: "Run camera UI tests in the iOS Simulator on CI with the stuntcam GitHub Action, XCUITest, Detox or Maestro, and switch the picture between test steps."
lead: "In CI, stuntcam needs a macOS runner with Apple silicon and Xcode 27. Turn the camera on once, then run your tests as usual, switching the picture between steps."
---

## GitHub Actions

```yaml
jobs:
  ui-tests:
    runs-on: xcode-27            # GitHub's Apple-silicon image with Xcode 27
    steps:
      - uses: actions/checkout@v7
      - uses: avinav-b/stuntcam@v1.3.2
        id: stuntcam
      - run: >
          stuntcam exec -- xcodebuild test -scheme MyAppUITests
          -destination "platform=iOS Simulator,id=${{ steps.stuntcam.outputs.udid }}"
```

The action installs stuntcam and turns on the camera in the booted simulator, or, if none is booted, in a new iPhone simulator on the newest iOS runtime. Pin a release tag, 1.3.0 or later. The first run on a runner can take a few minutes while the simulator boots for the first time.

If you pass your own `udid` for a simulator you just created, boot it once first (`xcrun simctl bootstatus <udid> -b`, then `xcrun simctl shutdown <udid>`), so its first boot doesn't time out.

| Input | Default | Does |
|---|---|---|
| `version` | the tag's | stuntcam version from npm |
| `up` | `true` | `false` only installs |
| `udid` | the booted iOS simulator, else `stuntcam-ci` (created if needed) | the simulator to turn the camera on in |
| `mode` | picked from the simulator’s state | `boot` (a shut-down simulator; Xcode Run and tests get the camera) or `launchd` (an already-booted one) |
| `grant` | | bundle ids to allow the camera and microphone, separated by spaces |
| `args` | | more `stuntcam up` arguments, e.g. `--source "qr:hello"` |

Outputs: `udid`, `path` (the `stuntcam` binary) and `version`.

## Switch the picture mid-test

Running apps pick up a new picture within a second, with no relaunch.

### XCUITest

Copy [`Stuntcam.swift`](https://github.com/avinav-b/stuntcam/blob/main/packaging/xcuitest/Stuntcam.swift) into your UI-test target:

```swift
func testExpiredTicket() throws {
    try Stuntcam.source("qr:TICKET-42-EXPIRED")
    let app = XCUIApplication()
    app.launch()
    XCTAssertTrue(app.staticTexts["Ticket expired"].waitForExistence(timeout: 5))

    try Stuntcam.source("qr:TICKET-43-VALID")
    XCTAssertTrue(app.staticTexts["Welcome"].waitForExistence(timeout: 5))
}
```

`Stuntcam.source` takes `scene`, `qr:TEXT`, or `image:` / `video:` with an absolute path. Keep the file in your test bundle: files in `~/Documents`, `~/Desktop`, `~/Downloads` or iCloud Drive can't be read from a test.

```swift
let photo = Bundle(for: Self.self).path(forResource: "receipt", ofType: "jpg")!
try Stuntcam.source("image:" + photo)
```

`Stuntcam.orient("landscapeLeft")` rotates the device. Run the tests through `stuntcam exec`. An example UI-test project: [`fixtures/e2e`](https://github.com/avinav-b/stuntcam/tree/main/fixtures/e2e).

### Detox

For Detox, turn the camera on in launchd mode and pass stuntcam's settings to Detox. Launchd mode needs a simulator that was booted normally: if it was booted with the camera on (boot mode), shut it down first.

```sh
export SIM=<udid>
npx stuntcam up --mode launchd --udid "$SIM"
eval "$(npx stuntcam env --udid "$SIM")"
npx detox test
```

Point Detox at that simulator, or it may boot another one without the camera: in `.detoxrc.js`, give the device
`device: { id: process.env.SIM }`. Detox tests run in Node on the Mac, so a test can switch the picture itself:

```js
const { execFileSync } = require('child_process');
const source = spec => execFileSync('npx', ['stuntcam', 'source', '--udid', process.env.SIM, spec]);

it('rejects an expired ticket', async () => {
  source('qr:TICKET-42-EXPIRED');
  await expect(element(by.text('Ticket expired'))).toBeVisible();
});
```

### Maestro

Maestro works in either mode. A flow can't run commands on the Mac, so set the picture between flows:

```sh
npx stuntcam up --udid "$SIM"
npx stuntcam source --udid "$SIM" qr:TICKET-42-EXPIRED
maestro test flows/expired.yaml
npx stuntcam source --udid "$SIM" qr:TICKET-43-VALID
maestro test flows/valid.yaml
```

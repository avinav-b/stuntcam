# CI and end-to-end tests

stuntcam needs an Apple-silicon Mac with Xcode 27, so in CI that means a macOS runner. Arm a simulator once, then run
your tests as usual. To test what your app does with different codes or pictures, switch the camera between steps.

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

The action installs the stuntcam of the tag you pin and puts `stuntcam` on `PATH`. It creates a `stuntcam-ci` iPhone on
the newest iOS runtime, boots it once (a new simulator's first boot takes a minute or more on a hosted runner), and arms
it in boot mode. On a slow runner the armed boot can fall back to launchd mode; UI tests through `stuntcam exec` get the
camera either way. When the release ships no self-test verdict for the runner's runtime, the action caches the one it
measures, so later runs skip the self-test. Use a release tag: the action is in releases after 1.2.0.

If you pass `udid` for a simulator you just created, boot it once yourself first (`xcrun simctl bootstatus <udid> -b`,
then `xcrun simctl shutdown <udid>`): `stuntcam up` gives up on a boot that isn't finished in five minutes (two before 1.3.1).

| Input | Default | Does |
|---|---|---|
| `version` | the tag's | stuntcam version from npm |
| `tarball` | | a local `stuntcam-<version>.tgz` to install instead |
| `up` | `true` | `false` only installs |
| `udid` | the only booted iOS simulator, else `stuntcam-ci` | the simulator to arm |
| `mode` | `boot` for a shut-down simulator | `launchd` for one that is already booted |
| `grant` | | bundle ids to allow the camera and microphone, separated by spaces |
| `args` | | more `stuntcam up` arguments, e.g. `--source "qr:hello"` |

Outputs: `udid`, `path` (the binary) and `version`.

[`.github/workflows/e2e.yml`](../.github/workflows/e2e.yml) runs this action on a fresh runner, with the UI test below.

## Switch the picture mid-test

Running apps pick up a new picture within about 250 ms, with no relaunch.

### XCUITest

Copy [`packaging/xcuitest/Stuntcam.swift`](../packaging/xcuitest/Stuntcam.swift) into your UI-test target:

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

`Stuntcam.source` takes `scene`, `qr:TEXT`, or `image:` / `video:` with an absolute path. Unlike `stuntcam source`, it
doesn't copy the file, so the simulator must be able to read it where it is: a file in your test bundle works, a file in
`~/Documents`, `~/Desktop`, `~/Downloads` or iCloud Drive doesn't (`Stuntcam.source` throws).

```swift
let photo = Bundle(for: Self.self).path(forResource: "receipt", ofType: "jpg")!
try Stuntcam.source("image:" + photo)
```

`Stuntcam.orient("landscapeLeft")` rotates the virtual device. Run the tests through `stuntcam exec`, in boot or launchd
mode. Without an armed simulator, `Stuntcam.source` throws an error that says so.
[`fixtures/e2e`](../fixtures/e2e/README.md) is a complete example.

### Detox

Detox sets its own libraries on every launch, so use launchd mode and give Detox stuntcam's variables. Detox then loads
stuntcam ahead of its own library:

```sh
export SIM=<udid>
npx stuntcam up --mode launchd --udid "$SIM"
eval "$(npx stuntcam env --udid "$SIM")"
npx detox test
```

Point Detox at that simulator, or it may boot another one, unarmed: in `.detoxrc.js`, give the device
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

Maestro (2.13) launches apps with `simctl launch`, which works in boot and launchd mode. A flow can't run commands on the Mac,
so set the picture between flows:

```sh
npx stuntcam up --udid "$SIM"
npx stuntcam source --udid "$SIM" qr:TICKET-42-EXPIRED
maestro test flows/expired.yaml
npx stuntcam source --udid "$SIM" qr:TICKET-43-VALID
maestro test flows/valid.yaml
```

# fixtures/e2e

A one-screen app that reads QR codes from the back camera and shows the last one it read, plus a UI test that switches
the picture mid-test with [`packaging/xcuitest/Stuntcam.swift`](../../packaging/xcuitest/Stuntcam.swift).
[`.github/workflows/e2e.yml`](../../.github/workflows/e2e.yml) runs it on a fresh runner after the setup-stuntcam action.

By hand, on an armed simulator (`stuntcam up --udid <udid>`), from the repo root:

```sh
swift tools/mkqr.swift fixtures/e2e/UITests "from the test bundle"   # the test's image, UITests/qr.png
(cd fixtures/e2e && xcodegen)                                         # E2E.xcodeproj
stuntcam exec -- xcodebuild test -project fixtures/e2e/E2E.xcodeproj -scheme E2E \
  -destination "platform=iOS Simulator,id=<udid>"
```

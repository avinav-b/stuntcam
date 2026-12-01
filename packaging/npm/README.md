<!-- SPDX-License-Identifier: Apache-2.0 -->
# stuntcam

A working camera for the iOS Simulator. Your app’s camera code runs unchanged: preview, photos, video and QR scanning.

```sh
npx stuntcam up
```

Then run your app the way you always do. `npx stuntcam down` turns it off, and `npx stuntcam doctor` explains what’s
wrong if there’s no camera.

Change the picture at any time: `npx stuntcam source image:/path/photo.png`, `video:/path/clip.mov`,
`qr:'any text'` or `webcam`. UI tests and CI (a GitHub Action, Detox, Maestro):
[stuntcam.dev/docs/ci](https://stuntcam.dev/docs/ci/).

Needs an Apple silicon Mac and Xcode 27. Works with native, React Native, Expo and Flutter apps, and nothing changes in
your app. Run it with `npx` rather than adding it as a dependency: the package only installs on macOS.

Docs: [stuntcam.dev/docs](https://stuntcam.dev/docs/) · Source: [GitHub](https://github.com/avinav-b/stuntcam) · Apache-2.0

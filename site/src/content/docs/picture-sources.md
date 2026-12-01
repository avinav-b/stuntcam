---
title: "Picture sources"
description: "Point the iOS Simulator's camera at your own image or video, a generated QR code, your Mac's webcam or the built-in test scene, and switch it live."
lead: "What the camera sees is yours to choose, and you can change it while your app runs. Running apps pick up a new picture within a second, with no relaunch."
---

## The sources

| Source | The camera shows |
|---|---|
| `scene` | The built-in test scene, with a QR code and an EAN-13 barcode. The default. |
| `image:PATH` | Your image file |
| `video:PATH` | Your video file |
| `qr:TEXT` | A QR code of `TEXT`, made for you |
| `webcam` | Your Mac’s camera, live |

```sh
npx stuntcam source image:/path/receipt.jpg
```

Apps launched later start with the source you set last. To start with one from the beginning, give it to `up`:

```sh
npx stuntcam up --source qr:'TICKET-42'
```

With several simulators booted, add `--udid <simulator>` to choose one.

## Your image or video

```sh
npx stuntcam source image:/path/photo.png
npx stuntcam source video:/path/clip.mov
```

Files anywhere on your Mac work, including `~/Documents`, `~/Desktop`, `~/Downloads` and iCloud Drive.

## A QR code

```sh
npx stuntcam source qr:'https://example.com/pay?id=42'
```

`TEXT` is everything after `qr:`, and your app’s scanner reads it back exactly. Quote it for the shell:

```sh
npx stuntcam source qr:'WIFI:S:net;T:WPA;P:secret;;'
npx stuntcam source qr:$'line 1\nline 2'
```

The text can be up to 2,331 bytes. For an EAN-13 barcode, use the `scene` source or an image of the barcode.

## Your Mac’s webcam

```sh
npx stuntcam source webcam
```

The first time, macOS asks you to allow camera access for “Stuntcam Camera”, the small app that feeds your webcam to the simulator.

- **Which camera:** the built-in camera, else the first external one. Name another with `webcam:NAME`: its name, a unique part of it, or its unique ID. A Continuity Camera or Desk View is used only when you name it.
- **No camera at hand:** `webcam:synthetic` is a moving test pattern.
- **Front and back:** one camera feeds both positions.
- **On only while used:** your Mac’s camera turns on while an app uses it and off a few seconds after. After 10 minutes unused the webcam source stops; `stuntcam source webcam` starts it again.
- **Over ssh and in CI** nobody can answer the permission prompt: use `video:` there.

While the webcam source is on, other programs running as you on this Mac can read the camera feed without their own camera permission. Other users on the Mac can’t.

## Device orientation

The virtual device rotates the same way, live:

```sh
npx stuntcam orient landscapeLeft
```

The values are `portrait`, `upsideDown`, `landscapeLeft`, `landscapeRight` and `auto`.

## In a test

To switch the picture between test steps, from XCUITest, Detox or Maestro, see [Switch the picture mid-test](/docs/ci/#switch-the-picture-mid-test).

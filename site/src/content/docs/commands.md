---
title: "Commands"
description: "Every stuntcam command and its options, and its exit codes."
lead: "Run any command with npx stuntcam, or stuntcam once it is on your PATH. Add -h after a command to list its options."
---

## The ones you’ll use

| Command | What it does |
|---|---|
| `up` | Turns on the camera in a simulator |
| `source` | Changes the picture, live |
| `status` | Shows what each simulator is doing |
| `doctor` | Explains why there is no camera |
| `down` | Turns the camera off, with no reboot |
| `exec` | Runs your tests so the simulators they use get the camera |

## Which simulator

Every command that acts on a simulator takes `--udid <simulator>`. Without it, stuntcam uses the booted simulator. If several are booted, it asks you to pick one; if none is, it uses the one booted most recently. `xcrun simctl list devices` lists the ids.

## up

```text
stuntcam up [--udid U] [--mode boot|launchd] [--reboot] [--grant BUNDLE]… [--source S] [--log]
```

Turns on the camera: launchd mode on a booted simulator, boot mode on a shut-down one (or with `--reboot`), which Xcode’s Run and Xcode tests need.

- `--grant BUNDLE` allows the camera and microphone for that app, so no alert appears. Repeat it for several apps. It quits the app if it is running.
- `--source S` starts with a picture source, as `source` takes it.
- `--log` writes a log of why an app got no camera, under `~/Library/Application Support/stuntcam/logs/`.

The first time you use an iOS runtime, `up` runs a self-test on a hidden simulator (30 to 90 seconds) and only turns the camera on if it passes. `--allow-unverified` turns it on anyway; `--skip-verify` skips the test.

## source

```text
stuntcam source [--udid U] scene | image:PATH | video:PATH | qr:TEXT | webcam[:NAME]
```

Switches the picture live; running apps switch within a second, and apps launched later start with it. Each source: [Picture sources](/docs/picture-sources/).

## orient

```text
stuntcam orient [--udid U] portrait | upsideDown | landscapeLeft | landscapeRight | auto
```

Sets the virtual device’s orientation, live.

## status

```text
stuntcam status [--json]
```

Lists your simulators: whether each has the camera on (`boot` or `launchd`) or not (`booted-unarmed`, or `unarmed` when shut down), its picture source, and any apps where stuntcam turned itself off.

## doctor

```text
stuntcam doctor [--json]
```

Checks Xcode, the simulator runtimes, stuntcam’s own files and every booted simulator, and says what’s wrong. Attach `doctor --json` to bug reports.

## down

```text
stuntcam down [--udid U]
```

New launches stop getting the camera. Nothing reboots, and apps already running keep it until they quit. It also ends that simulator’s webcam session.

## exec

```text
stuntcam exec -- CMD…
```

Runs a command, such as `xcodebuild test` or a CI script, so the simulators it uses get the camera, including the apps your UI tests launch. It passes the command’s exit code through and reports which apps used the camera.

## env

```text
stuntcam env [--udid U]
```

Prints the settings that give apps the camera, for Detox and other tools that launch apps themselves: `eval "$(stuntcam env)"`.

## trace

```text
stuntcam trace [--json] [--udid U] [--pid N] BUNDLE
```

The app’s recent camera calls, with timings, to check that it used the camera. It works while the app runs and after it exits.

## sentinel

```text
stuntcam sentinel ls | clear [--udid U] [--bundle B]
```

If stuntcam crashes or hangs twice in an app, it turns itself off there. `ls` shows why; `clear --bundle B` turns the camera back on. Upgrading stuntcam, or waiting 24 hours, also clears it.

## chain

```text
stuntcam chain add | rm | ls [--udid U] [LIB]
```

If another tool’s library stops loading after `stuntcam up`, `chain add` puts it back.

## More commands

| Command | What it does |
|---|---|
| `verify [--runtime V] [--fresh]` | Runs the self-test on a runtime. Exit 0 pass, 1 fail, 2 inconclusive |
| `service install --only U…` | Turns the camera on again automatically when those simulators boot |
| `version [--check]` | The version; `--check` checks the installed files are intact |
| `gc [--dry-run]` | Cleans up files left by deleted simulators and old versions |

## Exit codes

`0` ok, `1` failed, `2` inconclusive (`verify` only), `64` wrong arguments. `exec` passes your command’s own exit code through.

Every flag, with the details: the [CLI reference on GitHub](https://github.com/avinav-b/stuntcam/blob/main/cli/README.md).

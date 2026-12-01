# stuntcam commands

Run any command with `npx stuntcam`, or `stuntcam` once it’s on your `PATH`. Add `-h` after a command to see its
options.

## The ones you’ll use

| Command | What it does |
|---|---|
| `up` | Turns on the camera in a simulator |
| `source` | Changes the picture, live |
| `status` | Shows what each simulator is doing |
| `doctor` | Explains why there’s no camera |
| `down` | Turns the camera off, with no reboot |
| `exec` | Runs your tests so the simulators they use get the camera |

**Which simulator:** every command that acts on a simulator takes `--udid <simulator>`. Without it, stuntcam uses the
booted simulator. If several are booted, it asks you to pick one; if none is, it uses the one booted most recently.
`xcrun simctl list devices` lists the ids.

## up

```
stuntcam up [--udid U] [--mode boot|launchd] [--reboot] [--grant BUNDLE]… [--source S] [--log]
```

Turns on the camera. On a booted simulator, apps launched from then on get it (launchd mode). A shut-down simulator is
booted with the camera on, so Xcode’s Run (⌘R) and Xcode tests get it too (boot mode); `--reboot` does the same for a
simulator that’s already running.

- `--grant BUNDLE` allows the camera and microphone for that app, so no permission alert appears. Repeat it for several
  apps. It quits the app if it’s running.
- `--source S` starts with a picture, as `source` takes it.
- `--log` writes a log of why an app got no camera, under `~/Library/Application Support/stuntcam/logs/`.

The first time you use an iOS runtime, `up` runs a self-test on a hidden simulator (30 to 90 seconds) and only turns the
camera on if it passes. `--allow-unverified` turns it on anyway; `--skip-verify` skips the test.

## source

```
stuntcam source [--udid U] scene | image:PATH | video:PATH | qr:TEXT | webcam[:NAME]
```

Changes the picture. Running apps switch within a second, and apps launched later start with it.

| Source | The camera shows |
|---|---|
| `scene` | The built-in test scene, with a QR code and an EAN-13 barcode. The default |
| `image:PATH` | Your image. Files anywhere on your Mac work, including `~/Documents` and iCloud Drive |
| `video:PATH` | Your video |
| `qr:TEXT` | A QR code of `TEXT`, up to 2,331 bytes. Quote it for the shell: `qr:'WIFI:S:net;T:WPA;P:secret;;'` |
| `webcam` | Your Mac’s camera, live. `webcam:NAME` picks a camera by name; `webcam:synthetic` is a moving test pattern |

The first time you use the webcam, macOS asks you to allow camera access for “Stuntcam Camera”. While it’s on, other
programs running as you on this Mac can read the camera feed without their own camera permission.

## orient

```
stuntcam orient [--udid U] portrait | upsideDown | landscapeLeft | landscapeRight | auto
```

Rotates the device, live.

## status

```
stuntcam status [--json]
```

Lists your simulators: whether each has the camera on (`boot` or `launchd`) or not (`booted-unarmed`, or `unarmed` when
shut down), its picture, and any apps where stuntcam turned itself off.

## doctor

```
stuntcam doctor [--json]
```

Checks Xcode, the simulator runtimes, stuntcam’s own files and every booted simulator, and says what’s wrong. Attach
`doctor --json` to bug reports.

## down

```
stuntcam down [--udid U]
```

New launches stop getting the camera, with no reboot. Apps already running keep it until they quit.

## exec

```
stuntcam exec -- CMD…
```

Runs a command, such as `xcodebuild test` or a CI script, so the simulators it uses get the camera, including the apps
your UI tests launch. It passes the command’s exit code through and says which apps used the camera. Give
`xcodebuild` the destination by id: `-destination "platform=iOS Simulator,id=$SIM"`.

## env

```
stuntcam env [--udid U]
```

Prints the settings that give apps the camera, for Detox and other tools that launch apps themselves:
`eval "$(stuntcam env)"`.

## trace

```
stuntcam trace [--json] [--udid U] [--pid N] BUNDLE
```

Shows the app’s recent camera calls, with timings, so you can check it used the camera. It works while the app runs
and after it quits. The JSON output is described [below](#trace---json).

## sentinel

```
stuntcam sentinel ls | clear [--udid U] [--bundle B]
```

If stuntcam crashes or hangs twice in an app, it turns itself off there. `ls` shows why; `clear --bundle B` turns the
camera back on. Upgrading stuntcam, or waiting 24 hours, also clears it.

## chain

```
stuntcam chain add | rm | ls [--udid U] [LIB]
```

If another tool’s library stops loading after `stuntcam up`, `chain add` puts it back.

## More commands

| Command | What it does |
|---|---|
| `verify [--runtime V] [--fresh]` | Runs the self-test on a runtime |
| `service install --only U…` | Turns the camera on again automatically when those simulators boot. `service uninstall` removes it |
| `version [--check]` | Prints the version; `--check` checks the installed files are intact |
| `gc [--dry-run]` | Cleans up files left by deleted simulators and old versions |

## Exit codes

`0` ok, `1` failed, `2` inconclusive (`verify` only), `64` wrong arguments. `exec` passes your command’s own exit code
through.

## trace --json

Version 1 of the format. Fields may be added, but are never renamed or removed.

| Field | Meaning |
|---|---|
| `schema` | `1` |
| `udid`, `simulator`, `bundle`, `pid`, `build` | The simulator, the app, its process and the stuntcam build |
| `running` | Whether that process is still running (`null` if unknown) |
| `file`, `location` | Where the trace was read from |
| `written`, `written_ns` | When the app last wrote it |
| `recorded`, `ring_size` | How many camera calls were recorded, and how many are kept (the last 64) |
| `timebase` | `{numer, denom}`, to turn `mach` times into nanoseconds |
| `ops[]` | The camera calls, oldest first: `index`, `op`, `wall` / `wall_ns`, `mach`, `host_ns`, `settings_id`, `arg`, `delta_ms` (milliseconds from that photo’s shutter) |
| `photos[]` | One entry per photo: `settings_id`, `stages`, `in_order`, `monotonic`, `complete`, `error` (0 means it was delivered), `host_ns`, `ms`, `timestamp_minus_slot12_ms`, `timestamp_s` |
| `others[]` | Older traces for the same app: `pid`, `file`, `location`, `written` |

The `op` values include `activate`, `session-start`, `session-stop`, the stages of each photo (`shutter` first,
`did-finish` last), `movie-start`, `movie-stop` and `crash`. `SIMCAM_TRACE=0` in the app’s environment turns tracing off.

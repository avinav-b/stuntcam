---
title: "AI coding agents"
description: "Install the stuntcam skill so Claude Code, Codex, Cursor and other coding agents can turn on the iOS Simulator's camera and test camera features on their own."
lead: "Coding agents can run stuntcam on their own. The stuntcam skill tells them how, so an agent working on your camera feature can test it in the Simulator instead of mocking the camera."
---

## Install the skill

| Agent | Install |
|---|---|
| Claude Code | `/plugin install stuntcam --marketplace avinav-b/stuntcam` |
| Codex, Cursor and others | `npx skills add avinav-b/stuntcam` |
| By hand | Copy [SKILL.md](https://github.com/avinav-b/stuntcam/blob/main/packaging/agent-skill/skills/stuntcam/SKILL.md) into your agent’s skills folder as `stuntcam/SKILL.md` |

## What the skill tells the agent

- **Allow the camera up front.** `up --grant <bundle id>` allows the camera and microphone, so no permission alert waits for a person.
- **Script what the camera sees.** `source qr:` and `source image:` test scanning and photo flows with exact, known input.
- **Check the result.** `status --json` says whether the simulator has the camera on, and `trace` shows the app’s recent camera calls, so the agent can tell the camera was really used.
- **Wait for the first run.** The first `up` takes 30 to 90 seconds for its self-test, and the skill tells the agent it isn’t stuck.
- **Work with test tools.** For Detox and other tools that inject libraries, it uses launchd mode and `stuntcam env`.

## A session, step by step

This is the loop the skill gives the agent. `UDID` is the simulator’s id, as the first command prints it:

```sh
# 1. find the simulator's id, then turn the camera on and allow it for your app
xcrun simctl list devices booted
npx stuntcam up --udid "$UDID" --grant com.example.app

# 2. launch the app, then check the mode is boot or launchd
npx stuntcam status --json

# 3. show the app a code and read what it did
npx stuntcam source qr:'TICKET-42-EXPIRED'
npx stuntcam trace com.example.app --json
xcrun simctl io "$UDID" screenshot shot.png
```

## When the camera stays black

The skill sends the agent to `npx stuntcam doctor --json` first: its `checks` name the problem. The common fixes are in [Troubleshooting](/docs/troubleshooting/).

## For tools that read docs

[llms.txt](/llms.txt) is a plain-text summary of stuntcam for language models.

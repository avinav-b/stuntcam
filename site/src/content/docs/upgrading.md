---
title: "Upgrading"
description: "How to upgrade stuntcam, and what changed for environment variables in 1.2.0."
lead: "Upgrading never needs a reboot. Run the new version’s stuntcam up, and apps get the new version from their next launch."
---

## How to upgrade

```sh
npx stuntcam@latest up
```

A simulator whose camera an older version turned on keeps it through the upgrade, so nothing else needs to change.

## From 1.1.0

stuntcam 1.2.0 renamed its environment variables from `M2_*` and `M5_*` names to `SIMCAM_*` names. If you set one yourself, switch to its `SIMCAM_` name: the old names stop working by 2.0.

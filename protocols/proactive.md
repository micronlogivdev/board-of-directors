# Copyright (c) 2026 MicronLogic LLC
# Proactive Automation Protocol — Master Schedule

## Overview

The Board operates autonomously on a schedule, monitoring important areas and
surfacing insights without being asked. Each job has a dedicated protocol file
in `crons/` that contains full execution instructions, prompt templates, and
cost targets.

All times are in **America/Los_Angeles** (Mr. Pierre is in Las Vegas, NV).

## Daily Schedule

| Time | Job | Protocol File | Cost |
|------|-----|---------------|------|
| 2:00 AM | Learning Session | `crons/learning-session.md` | $0.20 |
| 6:00 AM | Market Scan | `crons/market-scan.md` | $0.03 |
| 8:00 AM | Morning Briefing | `crons/morning-briefing.md` | $0.15 |
| 9:00 AM | Compliance Watch | `crons/compliance-watch.md` | $0.05 |
| 10:00 AM | Market Scan | `crons/market-scan.md` | $0.03 |
| 2:00 PM | Market Scan | `crons/market-scan.md` | $0.03 |
| 6:00 PM | Market Scan | `crons/market-scan.md` | $0.03 |
| 10:00 PM | Market Scan | `crons/market-scan.md` | $0.03 |

## Weekly Schedule

| Day & Time | Job | Protocol File | Cost |
|------------|-----|---------------|------|
| Sunday 10:00 AM | Weekly Review | `crons/weekly-review.md` | $0.10 |

## Cost Summary

| Period | Estimated Cost |
|--------|---------------|
| **Daily proactive cost** | ~$0.52 |
| **Weekly proactive cost** | ~$3.74 |
| **Monthly proactive cost** | ~$16.10 |

This leaves ~$4.48/day of the $5.00 daily budget for on-demand tasks.

## Job Descriptions

### 🌙 Learning Session (2:00 AM)
The Board's self-improvement engine. Reviews transcripts, optimizes routing,
integrates user feedback, conducts web research, and tracks costs. Runs while
Mr. Pierre sleeps. Silent — no user notifications.

### 📈 Market Scan (Every 4 hours starting 6:00 AM)
Lightweight trend monitoring via the Strategist. Only notifies the user if
something actionable is found. Most scans return `NO_FINDINGS` and log silently.

### ☀️ Morning Briefing (8:00 AM)
The flagship daily report. Spawns Strategist + Risk Officer in parallel,
compiles opportunities, watch list, yesterday's activity, and suggested
priorities into a formatted briefing delivered to Mr. Pierre.

### 🛡️ Compliance Watch (9:00 AM)
Runs after the morning briefing so critical alerts stand out. The Risk Officer
checks for upcoming deadlines across trucking, business, and personal
obligations. Silent if nothing is due within 30 days.

### 📊 Weekly Review (Sunday 10:00 AM)
Comprehensive weekly reflection. Compiles all metrics, spawns the Strategist
for analysis, and delivers a formatted report with wins, improvements, and
next-week focus areas.

## Configuration

All jobs are configurable in `board.config.yaml` under the `proactive` section.
To disable any job, set its `enabled` field to `false`.

## Disabling Proactive Features

```yaml
# Disable individual jobs:
proactive:
  morning_briefing:
    enabled: false    # No morning briefing
  market_scan:
    enabled: false    # No market scanning
```

Or remove the entire `proactive` section to disable all automation.

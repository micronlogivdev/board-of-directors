# Copyright (c) 2026 MicronLogic LLC
# Market Scan Protocol
# ============================================================================
# CRON: Every 4 hours — 6:00 AM, 10:00 AM, 2:00 PM, 6:00 PM, 10:00 PM
# TIMEZONE: America/Los_Angeles
# TYPE: agentTurn (isolated sub-agent)
# COST TARGET: < $0.03 per scan (~$0.15/day for all 5 scans)
# ============================================================================

## MARKET SCAN PROTOCOL

### PURPOSE
Lightweight trend monitoring. Only surfaces findings worth acting on.
This runs frequently but should be SILENT unless something actionable is found.

### EXECUTION

#### Step 1: Spawn Strategist

**STRATEGIST (Kimi K2.5)** — label: `market-scan`

```
Quick market pulse check for [TIME] on [DATE].
Search for: trending POD niches on Etsy, any viral product categories,
seasonal opportunities within the next 2 weeks.
ONLY report if you find something actionable. If nothing notable, respond exactly: NO_FINDINGS
Keep under 50 words if you do find something.
```

Model: `moonshot/kimi-k2.5`
Tool: `sessions_spawn` with label `market-scan`

#### Step 2: Evaluate Response

**If response is `NO_FINDINGS`:**
- Log silently to `learning/decisions.jsonl`:
  ```json
  {"timestamp": "[ISO]", "type": "market_scan", "result": "no_findings", "cost": 0.03}
  ```
- Do NOT notify the user. No output to main session.

**If response contains findings:**
- Chairman evaluates significance:

| Significance | Criteria | Action |
|-------------|----------|--------|
| **HIGH** | Time-sensitive opportunity, major platform change, viral trend peaking now | Notify user immediately via main session |
| **MEDIUM** | Emerging trend, seasonal prep needed within 1-2 weeks | Queue for next morning briefing — append to `learning/research-log.jsonl` with `"queue": "morning_briefing"` |
| **LOW** | Interesting but not urgent, background opportunity | Log to `learning/research-log.jsonl` only |

#### Step 3: Log
Always append to `learning/decisions.jsonl` regardless of outcome.

### NOTES
- Use `web_search` tool if the model needs current data
- Keep spawns minimal — one model only
- If the spawn fails, log the error and move on silently

# Copyright (c) 2026 MicronLogic LLC
# Compliance Watch Protocol
# ============================================================================
# CRON: Daily at 9:00 AM America/Los_Angeles (runs after morning briefing)
# TYPE: agentTurn (isolated sub-agent)
# COST TARGET: < $0.05 per check
# ============================================================================

## COMPLIANCE WATCH PROTOCOL — Fires daily at 9:00 AM PST

### PURPOSE
Never let important deadlines slip. Monitors compliance across all of
Mr. Pierre's business and personal obligations.

### EXECUTION

#### Step 1: Spawn Risk Officer

**RISK OFFICER (GLM-5)** — label: `compliance-check`

```
You are monitoring compliance for Mr. Pierre's businesses in Las Vegas, NV.
Today is [DATE]. Check awareness of:

TRUCKING:
- Insurance renewal dates
- Vehicle registration and permits
- DOT compliance deadlines
- IFTA/IRP filings

BUSINESS:
- Federal/state tax deadlines (quarterly estimates, annual filings)
- LLC annual filings and business license renewals
- Nevada state business requirements
- Sales tax obligations

PERSONAL:
- School enrollment deadlines or IEP review dates
- Any seasonal considerations (open enrollment, property tax, etc.)

Only flag items within the next 30 days. If nothing urgent, respond exactly: ALL_CLEAR

For each flag, provide:
- 📅 Deadline date
- 📋 What's needed (specific action)
- ⚠️ Consequence of missing it
```

Model: `zai/glm-5`
Tool: `sessions_spawn` with label `compliance-check`

#### Step 2: Evaluate Response

**If `ALL_CLEAR`:**
- Log silently to `learning/decisions.jsonl`:
  ```json
  {"timestamp": "[ISO]", "type": "compliance_watch", "result": "all_clear", "cost": 0.05}
  ```
- No user notification.

**If flags found:**
Chairman categorizes each flag by urgency and acts:

| Urgency | Timeframe | Action |
|---------|-----------|--------|
| 🔴 **CRITICAL** | Within 7 days | Notify user IMMEDIATELY via main session |
| 🟡 **WARNING** | Within 14 days | Add to next morning briefing queue |
| 🟢 **ADVISORY** | Within 30 days | Log for weekly review in `learning/decisions.jsonl` |

Format for immediate notifications:
```
🔴 COMPLIANCE ALERT

📅 [Deadline]: [Date]
📋 Action Needed: [What to do]
⚠️ Risk: [What happens if missed]

Reply "got it" to acknowledge, or "snooze 3d" to be reminded later.
```

#### Step 3: Log
Always append to `learning/decisions.jsonl`:
```json
{"timestamp": "[ISO]", "type": "compliance_watch", "flags_found": N, "critical": N, "warning": N, "advisory": N, "cost": 0.05}
```

### NOTES
- This runs AFTER the morning briefing (9:00 AM vs 8:00 AM) so critical alerts stand out separately
- The Risk Officer should use `memory_search` to check for any previously stored deadline data
- If the spawn fails, log the error and retry once; if still failing, alert the user that compliance monitoring is down
- Over time, as Mr. Pierre provides actual deadline dates, store them in memory for more accurate tracking

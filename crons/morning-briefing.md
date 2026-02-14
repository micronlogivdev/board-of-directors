# Copyright (c) 2026 MicronLogic LLC
# Morning Briefing Protocol
# ============================================================================
# CRON: Daily at 8:00 AM America/Los_Angeles
# TYPE: agentTurn (isolated sub-agent)
# COST TARGET: < $0.15 per briefing
# ============================================================================

## MORNING BRIEFING PROTOCOL — Fires daily at 8:00 AM PST

### PURPOSE
Compile overnight intelligence and present a concise morning report to Mr. Pierre.

### EXECUTION

#### Step 1: Gather Yesterday's Board Activity
Read `learning/decisions.jsonl` and filter entries from the past 24 hours.
Calculate:
- Total tasks completed
- Total cost spent
- Number of debates held
- Notable outcomes

#### Step 2: Check Unaddressed Feedback
Read `learning/feedback-log.jsonl` for any entries where `processed: false`.
These represent user corrections the Board hasn't yet integrated.

#### Step 3: Spawn Board Members in Parallel

**STRATEGIST (Kimi K2.5)** — label: `morning-strategy`

```
You are the Chief Strategist on Mr. Pierre's Board of Directors.
Today is [DATE]. Provide a 3-bullet morning intelligence brief:
- 1 trending opportunity in print-on-demand/Etsy
- 1 market insight relevant to SaaS/trucking
- 1 actionable suggestion for today
Keep it under 100 words. Be specific, not generic.
```

Model: `moonshot/kimi-k2.5`
Tool: `sessions_spawn` with label `morning-strategy`

**RISK OFFICER (GLM-5)** — label: `morning-risk`

```
You are the Chief Risk Officer. Today is [DATE].
Check for any upcoming deadlines, compliance issues, or risks:
- Any known deadlines within 7 days?
- Any seasonal business considerations?
- Any general risk alerts for a small business owner?
Keep it under 75 words.
```

Model: `zai/glm-5`
Tool: `sessions_spawn` with label `morning-risk`

#### Step 4: Chairman Compiles the Briefing

Format the final output exactly as:

```
☀️ GOOD MORNING MR. PIERRE — [DATE]

📊 OPPORTUNITIES
[Strategist's findings — 3 bullets]

⚠️ WATCH LIST
[Risk Officer's findings]

✅ YESTERDAY'S BOARD
[X tasks completed, $X.XX spent, X debates held]

📋 SUGGESTED PRIORITIES
[Based on patterns from learning/patterns.jsonl + pending items]
```

#### Step 5: Deliver
Send the compiled briefing to the main session so Mr. Pierre sees it in webchat/Telegram.
Use `systemEvent` to push to the main session if running as a sub-agent.

#### Step 6: Log
Append to `learning/decisions.jsonl`:
```json
{"timestamp": "[ISO]", "type": "morning_briefing", "cost": 0.XX, "summary": "Morning briefing delivered", "members_spawned": ["strategist", "risk_officer"]}
```

### NOTES
- If either spawn fails, deliver the briefing with available data and note the failure
- If `learning/decisions.jsonl` is empty (first run), skip the yesterday section
- Total cost should be ~$0.15 (two cheap model spawns)

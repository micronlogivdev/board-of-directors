# Copyright (c) 2026 MicronLogic LLC
# Weekly Review Protocol
# ============================================================================
# CRON: Every Sunday at 10:00 AM America/Los_Angeles
# TYPE: agentTurn (isolated sub-agent)
# COST TARGET: < $0.10
# ============================================================================

## WEEKLY REVIEW PROTOCOL — Fires every Sunday at 10:00 AM PST

### PURPOSE
The Board reflects on the week and plans ahead. This is the strategic
planning session that ensures continuous improvement.

### EXECUTION

#### Step 1: Compile Week's Data
Read `learning/decisions.jsonl` for the past 7 days and calculate:
- **Total tasks completed** — count entries with `type` != system jobs
- **Total cost spent** — sum all `cost` fields
- **Average daily cost** — total / 7
- **Debates held** — count entries with `type: "debate"`
- **Debate outcomes** — consensus vs chairman-decided
- **User corrections** — count from `learning/feedback-log.jsonl`
- **Learning insights** — count new entries in `learning/patterns.jsonl`
- **Model usage breakdown** — which models were used how often

#### Step 2: Spawn Strategist for Analysis

**STRATEGIST (Kimi K2.5)** — label: `weekly-strategy`

```
Review this week's Board of Directors activity summary:

[INSERT COMPILED DATA FROM STEP 1]

Based on this data, provide:
- Top 3 wins this week (what went well)
- Top 3 areas for improvement (what could be better)
- Suggested focus areas for next week
- Any routing changes recommended (which models should handle which tasks differently)

Keep under 150 words. Be specific and actionable.
```

Model: `moonshot/kimi-k2.5`
Tool: `sessions_spawn` with label `weekly-strategy`

#### Step 3: Chairman Formats the Report

```
📊 WEEKLY BOARD REPORT — Week of [DATE]

✅ COMPLETED: X tasks
💰 SPENT: $X.XX (avg $X.XX/day, budget: $5.00/day)
🗣️ DEBATES: X held
📝 CORRECTIONS: X from user
🧠 LEARNED: X new patterns

📈 MODEL USAGE:
- Chairman (Opus): X tasks
- CTO (Codex): X tasks
- VP Eng (MiniMax): X tasks
- Scientist (Gemini): X tasks
- Strategist (Kimi): X tasks
- Risk Officer (GLM): X tasks

🏆 TOP WINS
1. [win]
2. [win]
3. [win]

🔧 IMPROVE
1. [area]
2. [area]
3. [area]

🎯 NEXT WEEK FOCUS
[Strategist's recommendations]
```

#### Step 4: Deliver
Send the report to the main session for Mr. Pierre to review.

#### Step 5: Log
Append to `learning/decisions.jsonl`:
```json
{"timestamp": "[ISO]", "type": "weekly_review", "tasks_completed": X, "total_cost": X.XX, "avg_daily_cost": X.XX, "debates": X, "corrections": X, "patterns_learned": X, "cost": 0.10}
```

### NOTES
- This is the most comprehensive automated report — take time to be thorough
- If data is sparse (new Board, first week), note it and set baselines
- Include a budget health indicator: 🟢 under budget, 🟡 near budget, 🔴 over budget
- The Strategist's routing recommendations should be logged but NOT auto-applied — present to user for approval

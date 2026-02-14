# Copyright (c) 2026 MicronLogic LLC
# Cost Tracking Protocol

## Overview

Every sub-agent spawn costs money. This protocol ensures the Board stays within budget and optimizes costs over time.

---

## Model Cost Reference

| Model | Input $/M tokens | Output $/M tokens | Avg Cost/Spawn (est.) |
|-------|------------------|--------------------|-----------------------|
| MiniMax M2.5 | $0.50 | $1.50 | ~$0.002 |
| Kimi K2.5 | $1.10 | $3.10 | ~$0.005 |
| GLM-5 | $1.40 | $4.20 | ~$0.006 |
| Gemini 2.5 Pro | $5.00 | $14.00 | ~$0.020 |
| Codex 5.3 | $7.50 | $20.00 | ~$0.030 |
| Opus 4.6 | $15.00 | $30.00 | ~$0.050 |

**Avg Cost/Spawn** assumes ~500 input tokens + ~300 output tokens per sub-agent call.

---

## Cost Estimation Before Spawning

Before EVERY sub-agent spawn, estimate cost:

```
estimated_cost = (input_tokens × input_rate) + (output_tokens × output_rate)
```

For quick estimation:
- **Single route (1 member):** Use Avg Cost/Spawn from table above
- **Quick consult (2 members):** Sum of 2 members' avg costs
- **Full debate (3-5 members + risk review):** Sum of all members' avg costs + risk review
- **With quality review:** Add reviewer's avg cost

**Example full debate cost:**
VP Eng ($0.002) + Scientist ($0.020) + Strategist ($0.005) + Risk Review ($0.006) = ~$0.033

---

## Daily Budget Tracking

### Configuration (from `board.config.yaml`):
- `budget.daily_limit`: Default $5.00 per day
- `budget.warning_threshold`: Default 0.80 (warn at 80%)
- `budget.hard_stop`: Default true (stop at 100%)
- `budget.track_costs`: Default true

### How to Track:
1. After each sub-agent completes, log actual cost to `learning/decisions.jsonl`
2. To check daily spend: sum all `cost` values in `decisions.jsonl` where `timestamp` is today
3. Compare against `budget.daily_limit`

### Budget Thresholds:

**At 80% of daily budget (warning):**
```
⚠️ Board budget alert: $4.00 of $5.00 daily limit used (80%).
Switching to cost-conscious mode. Will prefer cheaper models and skip optional reviews.
```

**At 100% of daily budget (hard stop):**
```
🛑 Daily Board budget of $5.00 reached.
To continue using Board members, reply "override budget" or wait until tomorrow.
Chairman will handle tasks directly until then.
```

If `budget.hard_stop` is `false`, warn but don't stop.

---

## Logging Format

Every spawn gets logged in `learning/decisions.jsonl`:

```json
{
  "timestamp": "2026-02-14T08:30:00-08:00",
  "task": "Review landing page code",
  "mode": "single",
  "members_consulted": ["vp_eng"],
  "reviewers": ["cto"],
  "models_used": ["minimax/MiniMax-M2.5", "openai/gpt-5.3-codex"],
  "estimated_cost": 0.032,
  "actual_cost": 0.028,
  "decision": "Code approved with minor fixes",
  "confidence": "HIGH",
  "escalated": false,
  "daily_total": 1.45
}
```

---

## Weekly Cost Summary

Generated every Sunday at midnight (via cron if configured) or on-demand when user asks "how much has the Board cost?"

**Format:**

```
## Board Cost Summary: Week of [date]

**Total spent:** $X.XX
**Daily average:** $X.XX
**Tasks completed:** N

### By Model:
- MiniMax M2.5: $X.XX (N tasks)
- Kimi K2.5: $X.XX (N tasks)
- GLM-5: $X.XX (N tasks)
- Gemini 2.5 Pro: $X.XX (N tasks)
- Codex 5.3: $X.XX (N tasks)
- Opus 4.6: $X.XX (N tasks)

### By Task Type:
- Coding: $X.XX (N tasks)
- Research: $X.XX (N tasks)
- Strategy: $X.XX (N tasks)
- Debates: $X.XX (N debates)

### Cost Optimization Suggestions:
- [e.g., "Codex was used for 3 simple coding tasks that MiniMax could have handled, potential savings: $0.08"]
- [e.g., "2 full debates were triggered for MEDIUM complexity tasks — quick consult would have saved $0.04"]
```

---

## Cost Optimization Rules

1. **Never use Opus for sub-agent work** — Opus is the Chairman (main session), already running. Don't spawn Opus sub-agents.
2. **Prefer MiniMax for first attempts** — If the task is coding and not architecture-level, start with MiniMax.
3. **Skip optional reviews for LOW complexity** — Only mandatory reviews (facts, finance, legal) apply.
4. **Batch related tasks** — If user sends 3 related coding tasks, handle in one sub-agent session instead of 3 separate spawns.
5. **Cache recent results** — If the same question was answered today, reference the previous answer via `memory_search` instead of re-spawning.
6. **Use Quick Consult over Full Debate** — Full debates cost 3-5x more. Reserve for genuinely HIGH complexity tasks.

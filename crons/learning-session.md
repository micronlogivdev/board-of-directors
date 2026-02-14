# Copyright (c) 2026 MicronLogic LLC
# Learning Session Protocol
# ============================================================================
# CRON: Daily at 2:00 AM America/Los_Angeles
# TYPE: agentTurn (isolated sub-agent)
# COST TARGET: < $0.20 per session
# ============================================================================

## LEARNING SESSION PROTOCOL — Fires daily at 2:00 AM PST

### PURPOSE
The Board studies and improves while Mr. Pierre sleeps. This is the
self-optimization engine that makes the Board smarter over time.

### EXECUTION

#### Phase 1: Transcript Review
- Read the last 24 hours of main session activity (use `memory_search` for recent interactions)
- Look for:
  - **Repeated requests** — user asking for the same thing multiple ways (indicates poor understanding)
  - **Failed tasks** — errors, retries, user saying "that's wrong"
  - **User corrections** — explicit overrides of Board output
  - **Frequently mentioned topics** — new interests or shifting priorities
- Log any new patterns to `learning/patterns.jsonl`:
  ```json
  {"timestamp": "[ISO]", "type": "pattern", "category": "repeated_request|failure|correction|topic_shift", "detail": "...", "source": "transcript_review"}
  ```

#### Phase 2: Routing Optimization
- Read `learning/decisions.jsonl` from the last 7 days
- For each task type in `board.config.yaml` routing_rules:
  - Count successes vs failures per model
  - Calculate average cost per task type
- Generate optimization suggestions:
  - If a **cheaper model consistently succeeds** on a task type currently routed to an expensive model → suggest downgrade
  - If a **model consistently fails** (>30% failure rate) on a task type → flag for removal from that route
  - If a task type has **no failures** across all models → suggest using cheapest available
- Log suggestions to `learning/patterns.jsonl`:
  ```json
  {"timestamp": "[ISO]", "type": "routing_suggestion", "task_type": "...", "current_model": "...", "suggested_model": "...", "reason": "...", "confidence": 0.X}
  ```

#### Phase 3: Feedback Integration
- Read `learning/feedback-log.jsonl` for entries where `"processed": false`
- For each unprocessed correction, determine what should change:
  - **a. Routing rules** — if the wrong model was chosen for a task type
  - **b. Prompt templates** — if the model was right but the output style was wrong (add user preference to prompts)
  - **c. Personality** — if the user wants a different communication tone from the Chairman
- Mark entries as processed:
  ```json
  {"timestamp": "[ISO]", "original_id": "...", "processed": true, "action_taken": "routing|prompt|personality", "detail": "..."}
  ```

#### Phase 4: Web Research (Conditional)
**Only runs if `learning.web_research: true` in `board.config.yaml`**

Spawn **Scientist (Gemini 2.5 Pro)** — label: `learning-research`

```
Research the latest developments in areas relevant to Mr. Pierre's businesses and life:
1. Print-on-demand / Etsy marketplace trends
2. Next.js / React / web development updates
3. Autism education resources and programs (Las Vegas area preferred)
4. Trucking industry news (regulations, market conditions)

Summarize top 3 findings in 100 words total. Include source URLs for each finding.
Focus on actionable intelligence, not general news.
```

Model: `gemini/gemini-2.5-pro`
Tool: `sessions_spawn` with label `learning-research`

Log findings to `learning/research-log.jsonl`:
```json
{"timestamp": "[ISO]", "type": "web_research", "findings": [...], "sources": [...], "cost": 0.XX}
```

#### Phase 5: Cost Summary
- Calculate total Board spending for the past 24 hours from `learning/decisions.jsonl`
- Calculate 7-day rolling average daily spend
- Compare against budget (`budget.daily_limit` in `board.config.yaml`, default $5.00)
- If trending above budget:
  - Log cost alert to `learning/patterns.jsonl`
  - Flag specific cost drivers (which models, which task types)
  - Suggest cost reduction measures

Final log entry:
```json
{"timestamp": "[ISO]", "type": "learning_session", "phases_completed": ["transcript", "routing", "feedback", "research", "cost"], "cost_24h": X.XX, "cost_7d_avg": X.XX, "suggestions_generated": N, "feedback_processed": N, "session_cost": 0.XX}
```

### NOTES
- This session runs unattended — never notify the user directly
- All output goes to learning logs only
- If any phase fails, continue with remaining phases and log the error
- Web research phase is the most expensive (~$0.10); skip if budget is tight
- Total cost: ~$0.05 without research, ~$0.20 with research

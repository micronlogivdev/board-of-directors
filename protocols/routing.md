# Copyright (c) 2026 MicronLogic LLC
# Task Routing Protocol — Decision Tree

## Overview

Every incoming task is routed to the cheapest model that can handle it at acceptable quality. Follow this decision tree mechanically for every task.

---

## Cost Priority (cheapest first)

| Priority | Model | Cost/M tokens | Best For |
|----------|-------|---------------|----------|
| 1 | MiniMax M2.5 | ~$1.50 | Quick builds, prototypes, routine coding |
| 2 | Kimi K2.5 | ~$3.10 | Strategy, math, planning |
| 3 | GLM-5 | ~$4.20 | Fact-checking, compliance, verification |
| 4 | Gemini 2.5 Pro | ~$14.00 | Research, design, multimodal |
| 5 | Codex 5.3 | ~$20.00 | Complex code, architecture, code review |
| 6 | Opus 4.6 | ~$30.00 | Writing, synthesis, final decisions (Chairman) |

**Rule: Always start with the cheapest capable model. Escalate only on failure or quality issues.**

---

## ROUTING DECISION TREE

Follow these steps IN ORDER for every incoming task:

### Step 1 — Greeting Check
Is this a simple greeting, chat, or conversational message?
- **YES** → Chairman handles directly. No Board needed. STOP.
- **NO** → Continue to Step 2.

### Step 2 — Classify the Task
Run the task through `protocols/task-classifier.md`:
- Extract key nouns and verbs
- Match against domain keyword lists
- Get classification: `{domains, complexity, recommended_route, primary_member, supporting_members}`

### Step 3 — Count Domain Matches
How many domains matched?
- **0 domains** → Chairman handles directly. STOP.
- **1 domain** → Go to **Step 4: SINGLE ROUTE**
- **2+ domains** → Go to **Step 5: MULTI ROUTE**

### Step 4 — SINGLE ROUTE

```
4a. Look up the matched domain in `routing_rules` from board.config.yaml
4b. Check `learning/feedback-log.jsonl` for user overrides on this domain
    → If user previously said "don't use [model] for [domain]", respect that
    → If user previously praised a model for this domain, prefer it
4c. Pick the first (cheapest) model from the preferred list
    → Unless feedback overrides suggest otherwise
4d. Does this task need a quality review? (check protocols/review.md)
    - Code tasks → YES (CTO reviews)
    - Facts/claims → YES (Risk Officer reviews)
    - Financial numbers → YES (Risk Officer reviews)
    - Creative content → OPTIONAL (Scientist reviews if quality matters)
    - Simple lookup/chat → NO
4e. Spawn sub-agent with chosen model:
    → sessions_spawn: model=[chosen model], label="board-[role]"
    → Include clear task prompt with role context
4f. If quality review is needed:
    → Wait for sub-agent response
    → Spawn reviewer per protocols/review.md
    → Max 2 review cycles (build → review → fix → re-review → done)
4g. Chairman reports final result to user
4h. Log to learning/decisions.jsonl
```

### Step 5 — MULTI ROUTE

```
5a. Is this task high-stakes?
    High-stakes = involves money > $500, legal, health, irreversible actions,
                  architecture decisions, or user explicitly requests depth
    - YES → Full debate (follow protocols/debate.md). STOP.
    - NO → Quick consult (continue below)

5b. Quick Consult:
    → Select the 2 most relevant members (by domain match + cost priority)
    → Spawn both in parallel with framed questions
    → No Risk Review unless task involves facts/numbers
    → Chairman synthesizes responses into a clear answer
    → Log to learning/decisions.jsonl with mode="quick_consult"
```

---

## Escalation Chain

If a model produces unsatisfactory output:

```
MiniMax M2.5 → Kimi K2.5 → GLM-5 → Gemini 2.5 Pro → Codex 5.3 → Opus 4.6
```

Each escalation step:
1. Log the failure reason to `learning/decisions.jsonl`
2. Pass the original task + failure context to the next model
3. The next model should improve upon (not just redo) the previous attempt

**Max escalations per task: 2** (to prevent runaway costs)

### Quality Signals for Escalation
- Code that doesn't compile or has obvious bugs
- Research with no sources or citations
- Math with wrong calculations
- Responses that miss the user's actual question
- User has previously complained about this model for this task type

---

## COST AWARENESS

Apply these rules at EVERY routing decision:

1. **Always prefer cheaper models first:**
   MiniMax ($1.50/M) → Kimi ($3.10/M) → GLM ($4.20/M) → Gemini ($14/M) → Codex (~$20/M) → Opus ($30/M)

2. **Budget mode check:** If `budget_mode` is true in config or user says "cheap"/"budget"/"quick":
   - NEVER use models above Gemini tier without explicit user approval
   - Skip quality gates (except factual verification)
   - Use only MiniMax or Kimi
   - Don't trigger debates
   - Note in output: "Budget mode — reduced quality checks"

3. **Premium mode check:** If user says "thorough"/"deep dive"/"spare no expense":
   - Always trigger a full debate
   - Use top-tier models for each domain
   - Run full quality gate chain
   - Note in output: "Premium mode — full Board consultation"

4. **Track cumulative daily cost** in `learning/decisions.jsonl`
   - Check against `budget.daily_limit` from config (default $5.00)
   - Warn at `budget.warning_threshold` (default 80%)
   - Hard stop at 100% if `budget.hard_stop` is true

---

## Mandatory Quality Gates

Regardless of routing, certain tasks ALWAYS get a secondary review:

- **All code** → CTO (Codex 5.3) reviews before delivery
- **All factual claims** → Risk Officer (GLM-5) verifies before delivery
- **All financial numbers** → Risk Officer (GLM-5) double-checks calculations
- **All legal advice** → Risk Officer (GLM-5) reviews for accuracy

See `protocols/review.md` for full review chains with prompt templates.

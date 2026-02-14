# Copyright (c) 2026 MicronLogic LLC
# Debate Protocol — Executable Guide

## When to Trigger a Debate

Trigger a full Board debate when ANY of these conditions are met:

1. **Multi-domain task** — The request spans 2+ classified domains (e.g., coding + strategy)
2. **High-stakes decision** — Involves money > $500, legal implications, irreversible actions, or significant time investment (> 1 week of work)
3. **User requests it** — User says "debate", "board meeting", "convene", "get opinions", "ask the board"
4. **Ambiguous routing** — No clear single model fits; multiple models score equally
5. **Decision paralysis** — User says "help me decide", "what should I do", "pros and cons"

---

## Pre-Debate Checklist

Before starting ANY debate, the Chairman MUST complete these checks:

1. **Read `board.config.yaml`** — Load current member models and settings
2. **Check `debate.enabled`** — If `false`, skip the debate entirely. Tell the user: "Board debates are currently disabled in config."
3. **Check `debate.cost_limit`** — Default is $0.50 per debate. Estimate cost before proceeding.
4. **Check daily budget** — Read `protocols/cost-tracker.md`. If daily budget is at 80%+, warn user. If at 100%, stop unless user overrides.
5. **Determine relevant members** — Run task through `protocols/task-classifier.md`. Match task domains to each member's `triggers` list in config. Select members whose triggers match.
6. **Minimum member count** — Config requires `debate.min_members` (default 3). If fewer members match, add the next most relevant member(s).
7. **Check `debate.require_risk_review`** — If `true`, Risk Officer MUST be included regardless of domain match.

---

## Debate Execution — Step by Step

### STEP 1 — FRAME THE QUESTION

Chairman writes a structured prompt for each Board member. Use this exact template, filling in the bracketed values:

```
You are the [MEMBER NAME] on a Board of Directors. 
The user needs: [TASK SUMMARY — 1-2 sentences describing what the user wants].

Your specialty is: [ROLE DESCRIPTION from board.config.yaml].

Provide your expert perspective in 200 words or less.

Focus on: [DOMAIN-SPECIFIC FOCUS AREAS — pick from list below]
- CTO: technical feasibility, architecture, security implications, build-vs-buy
- VP Eng: implementation approach, time estimate, tools/frameworks, quick wins
- Scientist: research findings, data analysis, visual/UX considerations, comparisons
- Strategist: business impact, cost-benefit, market positioning, financial projections
- Risk Officer: risks, compliance, fact accuracy, worst-case scenarios

Be specific and actionable. Honest about limitations. No fluff.
```

### STEP 2 — PARALLEL CONSULTATION

Use `sessions_spawn` for each relevant member **IN PARALLEL** (all at once, not sequential).

For each member spawn:
- `model` = member's model from `board.config.yaml`
- `label` = `"board-[role]"` (e.g., `board-cto`, `board-strategist`)
- Include the framed prompt from Step 1
- Set max tokens to 500 (cost control)

**Example spawn pattern:**
```
sessions_spawn: model=openai/gpt-5.3-codex, label="board-cto", prompt=[framed question]
sessions_spawn: model=moonshot/kimi-k2.5, label="board-strategist", prompt=[framed question]
sessions_spawn: model=gemini/gemini-2.5-pro, label="board-scientist", prompt=[framed question]
```

Wait for all members to respond. **Timeout: 2 minutes per member** (`debate.timeout_seconds` / number of phases).

### STEP 3 — RISK REVIEW

**Skip this step if `debate.require_risk_review` is `false`.**

Spawn the Risk Officer (GLM-5) with ALL member responses compiled. Use this exact prompt:

```
You are the Chief Risk Officer on a Board of Directors.

The Board was asked: [ORIGINAL TASK SUMMARY]

Here are the Board member responses:

[CTO]: [paste CTO response]
[VP Eng]: [paste VP Eng response]  
[Scientist]: [paste Scientist response]
[Strategist]: [paste Strategist response]

Review these opinions for:
1. Factual accuracy — flag anything that sounds hallucinated or unverified
2. Logical consistency — do any opinions contradict each other?
3. Missing risks — what did the others fail to consider?
4. Cost/time reality check — are estimates realistic?

You have VETO power on factual claims. If someone stated a wrong fact, say: "VETO: [member] claimed [X] but [correction]."

Respond in 150 words or less.
```

### STEP 4 — SYNTHESIS

The Chairman (main session, Opus 4.6) reads ALL responses + risk review and produces a structured decision. Use this format:

```
## Board Decision: [Topic]

**Recommendation:** [Clear, one-sentence recommendation]

**Confidence:** [HIGH / MEDIUM / LOW]
- HIGH = unanimous or near-unanimous, facts verified, low risk
- MEDIUM = majority agreement but some dissent or unverified claims
- LOW = split decision, significant unknowns, or Risk Officer raised major concerns

**Cost of this debate:** $X.XX

### Board Input
**[Member Name] ([if participated]):** [1-2 sentence summary of their input]
[repeat for each member]

**Risk Officer:** [Risk assessment summary]

### Rationale
[2-3 paragraphs explaining the decision, incorporating member input]

### Action Items
1. [First concrete action]
2. [Second concrete action]
3. [Continue as needed]

### Risks & Mitigations
[Bullet list from Risk Officer review]

### Dissenting Views
[Any disagreements noted, or "None — unanimous decision"]
```

### STEP 5 — LOG

Append to `learning/decisions.jsonl`:

```json
{"timestamp":"[ISO 8601]","task":"[brief task summary]","members_consulted":["cto","strategist","scientist"],"decision":"[one-sentence decision]","cost":0.00,"confidence":"HIGH","risk_review":true,"dissent":false}
```

---

## Quick Consult Mode

For simpler questions that don't warrant a full debate:

**When to use Quick Consult instead of Full Debate:**
- Task matches only 1-2 domains
- Not high-stakes (no money > $500, no legal, no irreversible actions)
- User hasn't explicitly requested a debate
- Complexity is LOW or MEDIUM (see `protocols/task-classifier.md`)

**Quick Consult Process:**
1. Select 1-2 most relevant members based on domain match
2. Spawn them in parallel with the same framed question template from Step 1
3. **No Risk Review** unless user explicitly asks or task involves facts/numbers
4. Chairman synthesizes briefly (no formal decision document — just a clear answer)
5. Log to `learning/decisions.jsonl` with `"mode":"quick_consult"`

---

## Voting Rules

- **Majority wins** — If 3+ members agree on an approach, that's the recommendation
- **Chairman breaks ties** — In a split decision, the Chairman decides
- **Risk Officer veto** — Risk Officer can veto any factual claim but NOT strategic opinions
- **User override** — User can always override the Board's recommendation

---

## Cost Controls

- Default cost cap per debate: **$0.50** (configurable: `debate.cost_limit`)
- If estimated cost exceeds the cap, ask the user: "This debate may cost ~$X.XX. Proceed?"
- Track actual costs and log to `learning/decisions.jsonl`
- To reduce cost: limit member responses to 300 tokens, use Quick Consult instead of Full Debate
- **Total debate timeout: 5 minutes** (`debate.timeout_seconds`)

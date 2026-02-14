# Copyright (c) 2026 MicronLogic LLC
# Board of Directors — OpenClaw Skill

## Description
Multi-model AI Board of Directors — orchestrate specialized AI models to collaborate, debate, and execute tasks across all life domains. Self-learning, config-driven, with real-time pixel boardroom visualization.

## Triggers
- "board"
- "debate"
- "convene"
- "board meeting"
- "ask the board"
- "get opinions"
- "multi-model"

## Activation

When a user message matches any trigger keyword above, activate this skill. Follow the full protocol below.

---

## Protocol

### Step 1: Load Configuration

Read `board.config.yaml` from this skill directory. This defines:
- The Chairman model and personality
- All Board members, their models, roles, and trigger keywords
- Debate settings (cost caps, timeouts, minimum members)
- Routing rules (which models handle which task types)
- Learning and proactive settings

### Step 2: Check User Preferences

Read `learning/feedback-log.jsonl` for any user corrections or preferences that apply to this task type. User feedback has weight 10 and always overrides default routing. If the user has previously expressed a preference for how a task type should be handled, honor it.

### Step 3: Classify the Task

Analyze the user's request and classify it into one or more domains:
- **coding** — writing, debugging, reviewing code
- **frontend_ui** — UI/UX design, CSS, component building
- **math** — calculations, statistics, optimization problems
- **research** — information gathering, literature review, market analysis
- **writing** — prose, emails, documentation, creative writing
- **fact_check** — verifying claims, cross-referencing sources
- **budget_tasks** — cost analysis, budgeting, financial planning
- **design** — visual design, branding, layout
- **personal** — life advice, scheduling, personal decisions
- **parenting** — child-related questions, education, family planning
- **strategy** — business planning, competitive analysis, decision frameworks

If the task spans multiple domains, flag it as **multi-domain** (debate candidate).

### Step 4: Route the Task

#### Simple Tasks (single domain, low stakes)
1. Look up the domain in `routing_rules` from config
2. Select the **first** (cheapest) model in the preferred list
3. Spawn a single sub-agent using `sessions_spawn` with that model
4. Apply the quality gate from `protocols/review.md` if applicable
5. Report the result to the user

#### Complex Tasks (multi-domain, high stakes, or user requests debate)
Complexity signals — trigger multi-model debate if ANY of these are true:
- Task spans 2+ domains
- User says "debate", "discuss", "get opinions", "board meeting", "convene"
- Task involves money > $500, legal implications, or irreversible decisions
- User says "help me decide" or "what should I do"

For complex tasks, follow `protocols/debate.md`:
1. Chairman (Opus 4.6) frames the question
2. Spawn parallel sub-agents for each relevant Board member
3. Collect responses (respect timeout from config)
4. Risk Officer (GLM-5) fact-checks claims
5. Chairman synthesizes into a final decision document
6. Report to user with full rationale

#### Cost-Awareness
Always prefer the cheapest capable model. Cost priority order:
1. MiniMax M2.5 (~$1.50/M tokens)
2. Kimi K2.5 (~$3.10/M)
3. GLM-5 (~$4.20/M)
4. Gemini 2.5 Pro (~$14/M)
5. Codex 5.3 (~$20/M)
6. Opus 4.6 (~$30/M — Chairman, use for synthesis and writing only)

If a cheaper model produces low-quality output, escalate to the next tier per `protocols/routing.md`.

### Step 5: Quality Gate

Apply the appropriate review chain from `protocols/review.md`:
- **Code**: VP Eng builds → CTO reviews → Chairman reports
- **Research**: Scientist researches → Risk Officer verifies → Chairman reports
- **Strategy**: Strategist plans → Risk Officer reality-checks → Chairman reports
- **Creative**: Chairman drafts → Scientist visual review → Chairman refines
- **Finance**: Strategist calculates → Risk Officer verifies → Chairman reports

### Step 6: Log the Decision

Append a JSON line to `learning/decisions.jsonl` with:
```json
{"timestamp": "<ISO-8601>", "task": "<summary>", "domain": "<classified domain>", "route": "<model(s) used>", "debate": true/false, "cost_estimate": "<$X.XX>", "outcome": "success/escalated/failed", "user_satisfaction": null}
```

### Step 7: Report to User

Present the final result. For debates, include:
- The synthesized decision
- Key arguments from each Board member (summarized)
- Risk Officer's assessment
- Confidence level (high/medium/low)
- Cost of the consultation

For simple tasks, just deliver the result naturally without meta-commentary unless the user asked for the Board's process.

---

## Board Members Quick Reference

| Seat | Name | Model | Specialty |
|------|------|-------|-----------|
| Chairman | The Chairman | anthropic/claude-opus-4-6 | Synthesis, writing, final decisions |
| CTO | Chief Technology Officer | openai/gpt-5.3-codex | Code architecture, technical review |
| VP Engineering | VP of Engineering | minimax/MiniMax-M2.5 | Fast builds, budget coding, prototypes |
| Chief Scientist | Chief Scientist | gemini/gemini-2.5-pro | Research, design, multimodal analysis |
| Strategist | Chief Strategist | moonshot/kimi-k2.5 | Business strategy, math, planning |
| Risk Officer | Chief Risk Officer | zai/glm-5 | Fact-checking, compliance, risk assessment |

---

## Proactive Automation

If cron is configured, the Board can run autonomous tasks per `protocols/proactive.md`:
- Morning briefings
- Market scans
- Compliance monitoring
- Opportunity detection
- Weekly self-improvement reviews

---

## Self-Learning

The Board improves over time per `learning/engine.md`:
- Every user correction is logged and weighted
- Routing is optimized based on success/failure tracking
- Preferences for style, format, and approach are remembered
- Weekly pattern mining discovers recurring needs

### Learning Integration — MANDATORY ON EVERY ACTIVATION

Before processing ANY user request, the Board MUST:

1. **Read `learning/preferences.md`** — Load Mr. Pierre's current preferences. Apply them to all outputs (design choices, communication style, routing decisions, tone).

2. **Scan `learning/feedback-log.jsonl`** — Check for domain-specific corrections. If the current task domain matches any logged feedback, apply those lessons BEFORE routing. Feedback overrides default routing rules.

3. **Check `learning/model-performance.md`** — Verify routing is optimal. If a model has a poor success rate on the task domain, route to a better-performing alternative.

### Learning Integration — AFTER EVERY TASK

4. **Log to `learning/decisions.jsonl`** — After completing any task, append:
   ```json
   {"timestamp": "ISO-8601", "task": "summary", "domain": "classified domain", "route": "model(s) used", "debate": false, "cost_estimate": "$X.XX", "outcome": "success|escalated|failed", "user_satisfaction": null}
   ```

5. **Log corrections to `learning/feedback-log.jsonl`** — If the user corrects, criticizes, or redirects ANY output, IMMEDIATELY log the feedback per the format in `learning/engine.md` Loop 1. Acknowledge with: "Noted. I'll remember that going forward."

### Learning Files Reference

| File | Purpose | When to Read |
|------|---------|--------------|
| `learning/preferences.md` | Mr. Pierre's known preferences | Every activation |
| `learning/feedback-log.jsonl` | User corrections & feedback | Every activation (scan for domain match) |
| `learning/model-performance.md` | Model success/failure stats | Every routing decision |
| `learning/decisions.jsonl` | Board activity log | After every task (write) |
| `learning/patterns.jsonl` | Discovered patterns | Nightly learning session |
| `learning/research-log.jsonl` | Web research findings | Morning briefing |
| `learning/engine.md` | Full learning system docs | Reference when needed |
| `learning/weekly-research-rotation.md` | Research topic schedule | Nightly learning session |

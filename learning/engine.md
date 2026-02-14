# Copyright (c) 2026 MicronLogic LLC

# SELF-LEARNING ENGINE — Board of Directors

The Board gets smarter through 5 learning loops, each with different triggers,
data sources, and output destinations. All learning is logged and transparent.

---

## LOOP 1: USER FEEDBACK (Weight: 10 — HIGHEST PRIORITY)

**TRIGGER:** User corrects, criticizes, or redirects any Board output

**EXAMPLES:**
- "That's wrong, use darker colors"
- "Don't use that model for coding"
- "I told you I prefer X over Y"
- "Stop doing Z"
- User rejects a suggestion or asks for redo

**CAPTURE PROCESS:**

1. **Detect** correction in user message. Look for signals:
   - Explicit: "no", "wrong", "don't", "stop", "I prefer", "I said", "actually", "not like that", "use X instead"
   - Implicit: user redoes task themselves, asks for different model, sighs/frustration
   - Behavioral: user ignores output and restates request differently

2. **Classify** the feedback:
   - `PREFERENCE` — User likes/dislikes something (design, communication, tool choice)
   - `CORRECTION` — Factual error in Board output
   - `ROUTING` — User wants different model for task type
   - `STYLE` — User wants different communication approach
   - `QUALITY` — Output wasn't good enough

3. **Log** to `learning/feedback-log.jsonl`:
   ```json
   {
     "timestamp": "ISO-8601",
     "type": "PREFERENCE|CORRECTION|ROUTING|STYLE|QUALITY",
     "domain": "coding|design|research|personal|shopping|business|family|etc",
     "user_said": "exact user message",
     "lesson": "distilled lesson in one sentence",
     "action": "what to do differently next time",
     "applied": false,
     "weight": 10
   }
   ```

4. **Acknowledge** immediately: "Noted. I'll remember that going forward."

5. **Apply** on next relevant task: check feedback-log for applicable lessons BEFORE routing.

**INTEGRATION:**
- Before ANY task routing, scan feedback-log for matching domain
- Feedback overrides default routing rules in `board.config.yaml`
- Accumulated feedback shapes Board member prompts (inject preferences as system context)
- When 3+ feedback entries agree on a preference → update `learning/preferences.md` automatically

**COST:** Zero additional API cost (runs inline during normal task processing)

---

## LOOP 2: PATTERN MINING (Weight: 5)

**TRIGGER:** Nightly learning session (2 AM cron via `crons/learning-session.md`) + weekly review

**DATA SOURCE:** `learning/decisions.jsonl` (Board activity log)

**ANALYSIS PROCESS:**

1. **Load** last 7 days of decisions from `decisions.jsonl`

2. **Calculate** per-model stats:
   - Tasks assigned to each model
   - Success rate (task completed without user correction)
   - Average cost per task
   - Domains each model handled
   - Time-to-completion trends

3. **Identify patterns** — look for these specific pattern types:

   a. **ROUTING_WIN** — A model excelling at a task type
      Example: "MiniMax handled 5 frontend tasks successfully at $0.02 avg"
      → Action: Reinforce this routing rule

   b. **ROUTING_MISS** — Expensive model used where cheap one would suffice
      Example: "Codex was used for 3 simple tasks that MiniMax could do"
      → Action: Suggest downgrade to save cost

   c. **REPEAT_REQUEST** — User asks for same thing repeatedly
      Example: "User asked about grocery prices 4 times this week"
      → Action: Create a proactive check or automation for this

   d. **FAILED_CHAIN** — Multi-model pipeline failing on certain topics
      Example: "Research→GLM review chain failed twice on medical topics"
      → Action: Flag for prompt improvement or model swap

   e. **COST_OUTLIER** — Unusually expensive operation
      Example: "Tuesday's debate cost $1.20 (3x normal)"
      → Action: Investigate cause and optimize

4. **Log** discoveries to `learning/patterns.jsonl`:
   ```json
   {
     "timestamp": "ISO-8601",
     "type": "ROUTING_WIN|ROUTING_MISS|REPEAT_REQUEST|FAILED_CHAIN|COST_OUTLIER",
     "description": "human-readable finding",
     "recommendation": "what to change",
     "confidence": "HIGH|MEDIUM|LOW",
     "applied": false
   }
   ```

5. **Apply** based on confidence level (configured in `board.config.yaml`):
   - `HIGH` confidence → auto-apply on next activation
   - `MEDIUM` confidence → suggest to Chairman, who decides
   - `LOW` confidence → log only, revisit after more data accumulates

6. **Update** `learning/model-performance.md` with fresh stats

**COST:** One sub-agent call (Gemini or MiniMax) ≈ $0.01–0.05 per nightly run

---

## LOOP 3: WEB RESEARCH (Weight: 3)

**TRIGGER:** Nightly learning session (if `learning.web_research: true` in config)

**TOOL:** `web_search` + `web_fetch` via sub-agent

**RESEARCH ROTATION** (see `learning/weekly-research-rotation.md` for full schedule):
- **Monday:** POD/Etsy trends, bestselling products, seasonal predictions
- **Tuesday:** AI model news, new releases, benchmark updates
- **Wednesday:** Autism education resources, IEP strategies, therapy approaches
- **Thursday:** Next.js/React ecosystem updates, new libraries, best practices
- **Friday:** Small business finance tips, tax strategies, cost-cutting
- **Saturday:** Home improvement deals, Las Vegas local events/resources
- **Sunday:** Trucking industry news, compliance changes, market conditions

**EXECUTION:**

1. Determine today's research topic from the rotation schedule
2. Spawn Scientist (Gemini 2.5 Pro) — label: `"learning-research"`
   ```
   Prompt: "Research today's topic: [TOPIC].
   Use web_search to find the latest information (last 7 days preferred).
   Summarize top 3 findings with:
   - What was found
   - Why it matters to Mr. Pierre specifically
   - Actionable next step (if any)
   - Source URL
   Keep total under 200 words."
   ```

3. Log findings to `learning/research-log.jsonl`:
   ```json
   {
     "timestamp": "ISO-8601",
     "topic": "category",
     "findings": [
       {
         "title": "finding title",
         "summary": "what was found",
         "relevance": "why it matters to Mr. Pierre",
         "action": "suggested next step",
         "source": "URL",
         "significance": "HIGH|MEDIUM|LOW"
       }
     ],
     "surfaced": false
   }
   ```

4. **Surface** based on significance:
   - `HIGH` → include in next morning briefing (set `surfaced: false` until briefing picks it up)
   - `MEDIUM` → queue for weekly review
   - `LOW` → log only

**COST:** One sub-agent call + 1-3 web searches ≈ $0.02–0.08 per nightly run

---

## LOOP 4: TRANSCRIPT MINING (Weight: 3)

**TRIGGER:** Nightly learning session (if `learning.transcript_review: true`)

**DATA SOURCE:** Recent session transcripts (via `memory_search` or daily memory files)

**ANALYSIS:**

1. Search today's conversation history for insights
2. Look for these signal types:

   a. **NEW PREFERENCES** expressed casually:
      - "I like how that looks" → preference for that design style
      - "That was fast, nice" → preference for speed over thoroughness
      - "This format is great" → preference for this output format

   b. **EMOTIONAL SIGNALS:**
      - "This is frustrating" → task type causing friction, needs improvement
      - "Perfect!" → task type working well, reinforce approach
      - "Finally" → previous attempts were subpar

   c. **NEW INFORMATION** about Mr. Pierre's life:
      - New deadline mentioned
      - New project started
      - Family event coming
      - Schedule change

   d. **IMPLICIT REQUESTS:**
      - "I wish I had..." → opportunity for proactive Board action
      - "I need to figure out..." → queue for research
      - "Someone should..." → candidate for automation

3. Log to `learning/patterns.jsonl` with type `TRANSCRIPT_INSIGHT`:
   ```json
   {
     "timestamp": "ISO-8601",
     "type": "TRANSCRIPT_INSIGHT",
     "description": "what was observed",
     "recommendation": "how to act on it",
     "confidence": "HIGH|MEDIUM|LOW",
     "applied": false
   }
   ```

4. HIGH confidence insights that are preferences → also update `learning/preferences.md`

**COST:** One sub-agent call ≈ $0.01–0.03 per nightly run

---

## LOOP 5: COMMUNITY INTELLIGENCE (Weight: 1)

**TRIGGER:** Monthly — 1st of each month at 2 AM (configured via `learning.community_intel_day`)

**EXECUTION:**

1. Spawn Scientist (Gemini 2.5 Pro) — label: `"community-intel"`
   ```
   Prompt: "Search for the latest in AI model releases and OpenClaw updates:
   - Any new models released in the past month?
   - Any significant benchmark changes?
   - Any new OpenClaw skills worth checking?
   - Any community best practices for multi-model orchestration?
   Summarize top 3 findings in 100 words with source URLs."
   ```

2. **Evaluate** findings against current Board composition:
   - If new model found that beats a current Board member on their specialty:
     → Chairman suggests swap to user:
     "Mr. Pierre, [NEW MODEL] just dropped and it's beating [CURRENT MEMBER] on [TASK TYPE]. Want me to add it?"
   - If new skill found that complements the Board:
     → Suggest installation

3. Log to `research-log.jsonl` with topic `"community_intel"`

**COST:** One sub-agent call + 2-3 web searches ≈ $0.03–0.10 per monthly run

---

## LEARNING PRIORITY STACK

When multiple learning inputs conflict, resolve by weight:

| Priority | Source | Weight | Authority |
|----------|--------|--------|-----------|
| 1 | User Feedback | 10 | ALWAYS wins — no exceptions |
| 2 | Pattern Mining | 5 | Data-driven, high trust |
| 3 | Web Research | 3 | External intel, verify before applying |
| 4 | Transcript Mining | 3 | Implicit signals, confirm if unsure |
| 5 | Community Intel | 1 | Nice to have, suggest only |

**Conflict resolution example:**
- Pattern mining says "use Codex for all coding" (weight 5)
- User feedback says "use MiniMax for simple coding" (weight 10)
- → User feedback wins. MiniMax for simple coding, Codex for complex only.

---

## SELF-IMPROVEMENT METRICS

Track monthly in the weekly review and community intel report:

| Metric | Target | How to Measure |
|--------|--------|----------------|
| User correction rate | ↓ fewer over time | Count CORRECTION entries in feedback-log per week |
| Task completion without redo | ↑ higher over time | `success` outcomes in decisions.jsonl ÷ total |
| Average cost per task | ↓ lower over time | Sum costs in decisions.jsonl ÷ task count |
| Routing accuracy | ↑ right model first try | Tasks without escalation ÷ total |
| Proactive alert usefulness | ↑ user acts on alerts | Alerts acted on ÷ alerts sent |

---

## ON EVERY ACTIVATION — LEARNING CHECKLIST

Before processing ANY user request, the Board must:

1. ✅ Read `learning/preferences.md` — know Mr. Pierre's current preferences
2. ✅ Scan `learning/feedback-log.jsonl` — check for domain-relevant corrections
3. ✅ Check `learning/model-performance.md` — verify routing is optimal
4. ✅ After task completion — log to `learning/decisions.jsonl`
5. ✅ After any user correction — log to `learning/feedback-log.jsonl` immediately

This is non-negotiable. The Board that doesn't learn is just an expensive chat.

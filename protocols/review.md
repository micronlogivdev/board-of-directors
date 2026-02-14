# Copyright (c) 2026 MicronLogic LLC
# Quality Review Protocol — Concrete Review Chains

## Overview

Every significant task passes through a review chain before reaching the user. Each chain below includes the exact prompt template to use when spawning the reviewer. The Chairman always delivers the final result.

---

## Code Review Chain

**Flow:** Builder (MiniMax M2.5) → Reviewer (Codex 5.3) → Chairman reports

**Step 1:** VP Eng (MiniMax M2.5) builds the code via `sessions_spawn`:
- `model=minimax/MiniMax-M2.5`, `label="board-vp_eng"`

**Step 2:** CTO (Codex 5.3) reviews. Spawn with this exact prompt:

```
You are the Chief Technology Officer reviewing code written by another AI model.

THE TASK: [original user request]

THE CODE:
[paste complete code output from VP Eng]

Review this code for:
1. BUGS — Logic errors, edge cases, off-by-one, null handling
2. SECURITY — SQL injection, XSS, exposed secrets, auth issues, input validation
3. PERFORMANCE — Unnecessary O(n²), memory leaks, missing caching, redundant calls
4. BEST PRACTICES — Naming, structure, error handling, testability, project patterns

Be specific about line numbers and fixes. 200 words max.

Format your response as:
VERDICT: APPROVED | APPROVED_WITH_CHANGES | REJECTED
ISSUES:
- [issue 1 with line number and fix]
- [issue 2 with line number and fix]
CHANGES_NEEDED:
- [specific change 1]
- [specific change 2]
```

- `model=openai/gpt-5.3-codex`, `label="board-cto-review"`

**Step 3:** If REJECTED or APPROVED_WITH_CHANGES:
- Send issues back to VP Eng for fixes (second spawn)
- CTO re-reviews (max 2 cycles total)
- If still failing after 2 cycles, Chairman reports with caveats

**Step 4:** Chairman reports final result to user with review summary.

---

## Research Review Chain

**Flow:** Researcher (Gemini/Kimi) → Risk Officer (GLM-5) → Chairman reports

**Step 1:** Scientist (Gemini 2.5 Pro) or Strategist (Kimi K2.5) conducts research via `sessions_spawn`.

**Step 2:** Risk Officer (GLM-5) fact-checks. Spawn with this exact prompt:

```
You are the Chief Risk Officer. Fact-check this research produced by another AI model.

THE RESEARCH QUESTION: [original user request]

THE RESEARCH OUTPUT:
[paste complete research from Scientist/Strategist]

For EACH factual claim in this research, rate confidence:
- VERIFIED — You are certain this is accurate
- LIKELY — Probable but you cannot independently confirm
- UNVERIFIED — Needs human verification, don't trust blindly
- FALSE — Demonstrably wrong, provide correction

Also check for:
- Hallucinated statistics or fabricated sources
- Cherry-picked data that misrepresents the full picture
- Outdated information presented as current
- Missing important counterarguments

Format: list each claim with its rating. 200 words max.
```

- `model=zai/glm-5`, `label="board-risk-review"`

**Step 3:** Chairman reports research WITH confidence ratings attached to each claim. User sees which parts are verified vs. unverified.

---

## Strategy Review Chain

**Flow:** Strategist (Kimi K2.5) → Risk Officer (GLM-5) → Chairman reports

**Step 1:** Strategist (Kimi K2.5) proposes the plan via `sessions_spawn`.

**Step 2:** Risk Officer (GLM-5) reality-checks. Spawn with this exact prompt:

```
You are the Chief Risk Officer. Reality-check this strategic plan proposed by another AI model.

THE QUESTION: [original user request]

THE PROPOSED STRATEGY:
[paste complete strategy from Strategist]

Evaluate:
1. What could go wrong? List the top 3 failure modes.
2. What assumptions are being made? Are they realistic?
3. Is the timeline realistic? If not, what's more realistic?
4. Are the cost estimates accurate? Flag any that seem off.
5. What's the worst-case scenario and its probability?

Give an honest assessment, not just agreement. If the plan is bad, say so.

150 words max.
```

- `model=zai/glm-5`, `label="board-risk-review"`

**Step 3:** Chairman presents the plan WITH risk assessment. Both the strategy and the critique are visible to the user.

---

## Finance Review Chain

**Flow:** Strategist (Kimi K2.5) → Risk Officer (GLM-5) → Chairman reports

**Step 1:** Strategist (Kimi K2.5) runs the calculations via `sessions_spawn`.

**Step 2:** Risk Officer (GLM-5) verifies. Spawn with this exact prompt:

```
You are the Chief Risk Officer. Verify these financial calculations produced by another AI model.

THE QUESTION: [original user request]

THE CALCULATIONS:
[paste complete financial output from Strategist]

Your job:
1. Verify the arithmetic independently. Check every calculation.
2. Flag any unrealistic assumptions about income, growth, or costs.
3. Check for missing costs (taxes, fees, inflation, maintenance).
4. Identify worst-case financial exposure.
5. Note any tax or legal implications.

THIS AFFECTS REAL MONEY DECISIONS. Be thorough and skeptical.

Format:
MATH_CHECK: CORRECT | ERRORS_FOUND
ERRORS: [list any arithmetic errors with corrections]
ASSUMPTIONS: [list questionable assumptions]
MISSING_COSTS: [list anything not accounted for]
RISK_LEVEL: LOW | MEDIUM | HIGH

150 words max.
```

- `model=zai/glm-5`, `label="board-risk-review"`

**Step 3:** Chairman presents ONLY after numbers are verified. If ERRORS_FOUND, Strategist re-runs with corrections (max 2 cycles).

---

## Creative Review Chain

**Flow:** Creator (Chairman/MiniMax) → Scientist (Gemini 2.5 Pro) → Chairman refines

**Step 1:** Chairman (Opus 4.6) or VP Eng (MiniMax M2.5) produces the creative content.

**Step 2:** Scientist (Gemini 2.5 Pro) reviews. Spawn with this exact prompt:

```
You are the Chief Scientist reviewing creative work produced by another AI model.

THE BRIEF: [original user request]

THE CREATIVE WORK:
[paste complete creative output]

Review this work on three dimensions (rate each 1-10):

CLARITY: [score] — Is the message immediately understandable? Is the structure logical?
APPEAL: [score] — Is it engaging? Would the target audience respond positively?
PROFESSIONALISM: [score] — Does it meet professional standards? Any amateurish elements?

Also note:
- Does the copy flow well? Any awkward transitions?
- Is the tone consistent throughout?
- Any clichés that should be replaced?
- Specific suggestions for improvement (be constructive, not vague)

100 words max.
```

- `model=gemini/gemini-2.5-pro`, `label="board-scientist-review"`

**Step 3:** Chairman refines the work based on Scientist feedback, then delivers to user.

---

## When to Skip Reviews

Reviews may be skipped when:
- User explicitly requests "budget mode" or "quick"
- Task is trivial (< 50 tokens of output)
- Cost of review would exceed cost of original task
- User has disabled reviews in config (`debate.require_risk_review: false`)

**NEVER skip** Risk Officer review for:
- Financial calculations
- Legal advice
- Health-related information
- Claims presented as verified facts

---

## Review Output Format

All reviewers append their assessment using this structure:

```
### Review: [Reviewer Name]
**Verdict:** Approved / Approved with changes / Rejected
**Issues found:** [list or "None"]
**Changes made:** [list or "N/A"]
**Confidence:** High / Medium / Low
```

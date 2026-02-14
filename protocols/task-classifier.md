# Copyright (c) 2026 MicronLogic LLC
# Task Classification Guide

## Overview

This protocol classifies ANY incoming user task into domains, complexity, and recommended routing. The Chairman runs this classification on every non-trivial message before routing.

---

## Step 1 — Extract Key Terms

Read the user's message. Extract:
- **Key nouns:** what objects/concepts are mentioned
- **Key verbs:** what actions are requested
- **Modifiers:** urgency words, quality expectations, budget signals

---

## Step 2 — Match Against Domain Keyword Lists

Check the extracted terms against EACH domain below. A domain matches if **2+ keywords** are present, or **1 strong keyword** (marked with ★) is present.

### CODING
code, build, fix, bug, deploy, test, API, database, component, feature,
refactor, debug, CSS, HTML, JavaScript, Python, TypeScript, React, Next.js,
npm, git, server, endpoint, function, class, error, ★stack trace, ★compile,
★repository, ★pull request, ★merge, ★dockerfile, ★kubernetes

### RESEARCH
find, search, learn, compare, analyze, study, investigate,
★what is, ★how does, explain, research, article, paper, data,
★literature review, ★meta-analysis, ★systematic review

### MATH / FINANCE
calculate, budget, cost, price, ★how much, percentage, ROI,
tax, debt, savings, interest, payment, invoice, profit,
★amortization, ★compound interest, ★break-even, ★cash flow

### STRATEGY
plan, decide, ★should I, compare options, ★pros and cons,
roadmap, timeline, priority, goal, market, compete,
★pivot, ★go-to-market, ★competitive analysis, ★SWOT

### CREATIVE
design, write, create, content, post, video, image, brand,
logo, copy, headline, blog, social media, marketing,
★branding, ★campaign, ★wireframe, ★mockup

### PERSONAL
family, daughter, son, school, health, doctor, meal, grocery,
home, repair, furniture, schedule, appointment,
★meal plan, ★home improvement, ★family calendar

### PARENTING
★autism, ★IEP, education, therapy, behavior, development,
★sensory, ★social skills, ★special needs, ★504 plan,
★occupational therapy, ★speech therapy, ★ABA

### CODING_REVIEW
★review my code, ★check my code, ★PR review, ★pull request,
★code quality, ★code smell, ★refactor review

### FACT_CHECK
★is it true, ★verify, accurate, ★legitimate, ★scam, ★real,
★debunk, ★misinformation, ★source check

---

## Step 3 — Count Domain Matches

Count how many distinct domains matched from Step 2.

- **0 domains** → General/conversational (Chairman handles directly)
- **1 domain** → Single-domain task
- **2 domains** → Multi-domain task
- **3+ domains** → Complex multi-domain task

---

## Step 4 — Determine Complexity

Assess complexity based on domain count AND task characteristics:

### LOW Complexity
- Single domain match
- Straightforward request (clear ask, no ambiguity)
- No money, legal, or health implications
- Examples: "Fix this CSS bug", "What does this error mean?", "Write a tweet"

### MEDIUM Complexity
- Single domain but nuanced (requires expertise, judgment, or research)
- OR exactly 2 domains
- May involve moderate stakes
- Examples: "Should I use React or Vue for this project?", "Plan a content calendar", "Debug this performance issue"

### HIGH Complexity
- 3+ domains matched
- OR involves money > $500
- OR involves legal, health, or compliance
- OR involves irreversible architecture decisions
- OR user expresses uncertainty ("help me decide", "what should I do")
- Examples: "Should I quit my job to start a business?", "Redesign our entire app architecture", "Create a financial plan for the year"

---

## Step 5 — Map to Board Members

Based on matched domains, identify the primary and supporting Board members:

| Domain | Primary Member | Supporting Members |
|--------|---------------|-------------------|
| CODING | VP Eng (MiniMax M2.5) | CTO (Codex 5.3) for review |
| RESEARCH | Scientist (Gemini 2.5 Pro) | Risk Officer (GLM-5) for verification |
| MATH/FINANCE | Strategist (Kimi K2.5) | Risk Officer (GLM-5) for verification |
| STRATEGY | Strategist (Kimi K2.5) | Risk Officer (GLM-5) for reality-check |
| CREATIVE | Chairman (Opus 4.6) | Scientist (Gemini 2.5 Pro) for review |
| PERSONAL | Chairman (Opus 4.6) | Strategist (Kimi K2.5) if planning involved |
| PARENTING | Scientist (Gemini 2.5 Pro) | Chairman (Opus 4.6) for empathy/writing |
| CODING_REVIEW | CTO (Codex 5.3) | VP Eng (MiniMax M2.5) if fixes needed |
| FACT_CHECK | Risk Officer (GLM-5) | Scientist (Gemini 2.5 Pro) for research |

---

## Step 6 — Output Classification

Produce this classification object (internally, not shown to user unless `classification.show_classification` is `true` in config):

```json
{
  "domains": ["CODING", "STRATEGY"],
  "complexity": "MEDIUM",
  "recommended_route": "quick_consult",
  "primary_member": "vp_eng",
  "supporting_members": ["strategist"],
  "needs_review": true,
  "review_type": "code"
}
```

### Route Mapping:
- **LOW + 0-1 domains** → `"single"` or Chairman direct
- **MEDIUM + 1 domain** → `"single"` with quality review
- **MEDIUM + 2 domains** → `"quick_consult"`
- **HIGH (any)** → `"full_debate"`
- Override: if `classification.debate_threshold` in config is set to `"MEDIUM"`, debate on MEDIUM+ tasks too

---

## Quick Reference: Classification → Action

```
Classification Result        → Action
─────────────────────────────────────────────────
0 domains, any complexity    → Chairman handles directly
1 domain, LOW                → Single route, no review
1 domain, MEDIUM             → Single route + review
1 domain, HIGH               → Single route + mandatory review
2 domains, LOW/MEDIUM        → Quick consult (2 members)
2 domains, HIGH              → Full debate
3+ domains, any              → Full debate
User says "debate/board"     → Full debate (override)
User says "quick/budget"     → Single route, cheapest model
```

Then proceed to `protocols/routing.md` with the classification result.

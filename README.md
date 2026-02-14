# Copyright (c) 2026 MicronLogic LLC

# 🏛️ Board of Directors — Multi-Model AI Council for OpenClaw

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![OpenClaw Compatible](https://img.shields.io/badge/OpenClaw-Compatible-blue.svg)]()

**Orchestrate specialized AI models to collaborate, debate, and execute tasks across all life domains.**

---

## Features

- **6 Board Members** — Chairman (Opus 4.6), CTO (Codex 5.3), VP Eng (MiniMax M2.5), Scientist (Gemini 2.5 Pro), Strategist (Kimi K2.5), Risk Officer (GLM-5)
- **Self-Learning** — Tracks feedback, optimizes routing, discovers patterns automatically
- **Config-Driven** — One YAML file controls everything; swap models, adjust costs, customize behavior
- **Pixel Boardroom** — Real-time visualization of Board activity (Phase 5)
- **Proactive Automation** — Morning briefings, market scans, compliance monitoring
- **Cost-Aware Routing** — Always uses the cheapest model that meets quality requirements

## Quick Install

```bash
openclaw skills install board-of-directors
```

## Screenshot

> 🖼️ *Pixel boardroom visualization coming in Phase 5*

---

## Configuration

All settings live in `board.config.yaml`. The file is heavily commented — open it and adjust to your needs.

Key sections:
- **chairman** — The leader model (Opus 4.6 by default)
- **board_members** — 5 specialists with models, roles, and triggers
- **debate** — When and how multi-model debates happen
- **routing_rules** — Which models handle which task types
- **proactive** — Autonomous monitoring schedules
- **learning** — Self-improvement settings

## Board Members

| Seat | Model | Specialty | Cost |
|------|-------|-----------|------|
| 🪑 Chairman | Opus 4.6 | Synthesis, writing, decisions | $30/M |
| 💻 CTO | Codex 5.3 | Code review, architecture | $20/M |
| 🔧 VP Engineering | MiniMax M2.5 | Fast builds, prototypes | $1.50/M |
| 🔬 Chief Scientist | Gemini 2.5 Pro | Research, design, multimodal | $14/M |
| 📊 Chief Strategist | Kimi K2.5 | Strategy, math, planning | $3.10/M |
| 🛡️ Risk Officer | GLM-5 | Fact-checking, compliance | $4.20/M |

## How Debates Work

1. **Chairman frames** the question for the Board
2. **Members respond** in parallel (spawned as sub-agents)
3. **Risk Officer** fact-checks all claims
4. **Chairman synthesizes** into a final decision with rationale
5. **User receives** a structured decision document

Debates trigger automatically for complex, multi-domain, or high-stakes tasks. Cost-capped at $0.50 per debate by default.

## Self-Learning

The Board improves over time:
- **Feedback capture** — Every correction you make teaches the Board your preferences
- **Pattern mining** — Weekly review discovers recurring needs and optimizes routing
- **Web research** — Nightly sessions keep the Board current on your domains
- **Routing optimization** — Models that underperform get deprioritized automatically

## Example Configs

Pre-built configurations for common use cases:

- **`examples/solopreneur.yaml`** — POD, e-commerce, content creation focus
- **`examples/developer.yaml`** — Coding-heavy, CI/CD, code review focus
- **`examples/family.yaml`** — Parenting, budgeting, health, scheduling focus

Copy any example to `board.config.yaml` to use it:
```bash
cp examples/solopreneur.yaml board.config.yaml
```

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

MIT — see [LICENSE](LICENSE) for details.

## Credits

Built by **MicronLogic LLC** for the OpenClaw ecosystem.

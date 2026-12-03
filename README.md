# Asclepio AI Agent Browser

A browser for AI agents, built on the [agent-browser](https://github.com/vercel-labs/agent-browser) CLI. Asclepio gives every agent its own isolated space inside a real browser, records proof of every action, and speaks both CLI and MCP so any agent harness can drive it.

**Status:** early development (v0). See [docs/asclepio/ROADMAP.md](docs/asclepio/ROADMAP.md).

## Why

AI agents do their best work in a real browser: real pages, real logins, real clicks. But a shared browser mixes cookies, sessions and state between agents, and most automation tools cannot show what the agent actually did. Asclepio combines the strongest ideas from the open agent-browser ecosystem into one project: isolation per agent, proof per action, and an open control surface.

## Layers

| Layer | Path | What it does | Status |
| --- | --- | --- | --- |
| core | `cli/` | Rust CLI and daemon, accessibility-tree snapshots with refs, CDP control (upstream agent-browser) | working |
| spaces | `spaces/` | Named, persistent, isolated browser environments per agent: separate cookies, storage and logins | planned (v0.1) |
| actions | `actions/` | Hybrid action engine: fast JavaScript path with physical input fallback and an anti-ghost-click protocol, from the original Asclepio Browser prototype | planned (v0.2) |
| mcp | `mcp/` | MCP server so any MCP-compatible agent can drive the browser (upstream ships one; Asclepio extends it with spaces and replay) | base working |
| skill | `skill/` | Installable agent skill (SKILL.md) so Claude Code, Codex, Cursor and other harnesses learn to drive Asclepio | planned (v0.3) |
| ui | `ui/` | Electron three-column shell: task sidebar, agent conversation with action cards, live browser with ghost cursor | planned (v2) |
| docs | `docs/asclepio/` | Architecture and roadmap | started |

The full design lives in [docs/asclepio/ARCHITECTURE.md](docs/asclepio/ARCHITECTURE.md).

## Credits & Inspiration

**Code base:** this repository starts from [agent-browser](https://github.com/vercel-labs/agent-browser) by Vercel Labs (Apache-2.0). The upstream README is preserved at [docs/asclepio/UPSTREAM-README.md](docs/asclepio/UPSTREAM-README.md). Everything else below is inspiration only: ideas studied, no code copied.

| Project | What Asclepio takes from it | License |
| --- | --- | --- |
| [agent-browser](https://github.com/vercel-labs/agent-browser) (Vercel Labs) | **Code base.** Snapshot refs, daemon, sessions, MCP server | Apache-2.0 |
| [ego-lite](https://github.com/citrolabs/ego-lite) (Citro Labs) | Idea only: per-agent isolated Spaces, agent skill packaging, direct in-page JS execution | Closed source |
| [BrowserOS](https://github.com/browseros-ai/BrowserOS) | Ideas only: parallel agents in tabs, Chrome login import, session replay | AGPL-3.0 (no code reused) |
| [playwright-mcp](https://github.com/microsoft/playwright-mcp) (Microsoft) | Idea only: accessibility snapshots exposed over MCP | Apache-2.0 |
| [browser-use](https://github.com/browser-use/browser-use) | Idea only: persistent code execution context per session | MIT |
| [lightpanda](https://github.com/lightpanda-io/browser) | Idea only: lightweight engine option (already supported upstream) | AGPL-3.0 (no code reused) |
| [Polar Browser](https://polarbrowser.com) | Concept inspiration for the original Asclepio Browser prototype | Commercial product |

AGPL-licensed projects (BrowserOS, lightpanda) serve as references for concepts only. No AGPL code is copied into this repository, so Asclepio stays Apache-2.0.

## License

Apache-2.0, same as upstream. See [LICENSE](LICENSE) and [NOTICE](NOTICE).

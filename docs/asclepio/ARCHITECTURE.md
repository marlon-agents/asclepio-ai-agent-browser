# Asclepio AI Agent Browser: Architecture

This document describes the target architecture of Asclepio and where each piece comes from. For phase planning see [ROADMAP.md](ROADMAP.md).

## Overview

Asclepio is a browser for AI agents, built in layers on top of the agent-browser CLI (Rust, Apache-2.0, Vercel Labs). An agent connects through the CLI, through MCP, or through the installable skill, and drives a real browser. Each agent works inside its own Space: an isolated, persistent browser environment with its own cookies, storage and logins. Every action produces proof: the accessibility snapshot before and after, plus a screenshot.

```
agent harness (Claude Code, Codex, Cursor, custom)
        |
        v
skill (SKILL.md)  -->  core CLI / MCP server  -->  daemon  -->  browser (CDP)
                              |
                              +--> spaces: named isolated environments
                              +--> actions: hybrid JS + physical input engine
                              +--> replay: recorded proof of every action
ui (Electron shell) renders the same daemon state for a human watcher
```

## Layers

### core (upstream, working)

The agent-browser CLI and its daemon. The agent runs `snapshot` and receives the page as a compact accessibility tree with a stable ref (`@e1`, `@e2`, ...) per element, then acts on a ref. The browser stays open between commands. Chrome for Testing is the default engine, controlled over the Chrome DevTools Protocol. An MCP server (`cli/src/mcp.rs`) mirrors the CLI surface.

We do not fork this logic; we track upstream and build beside it.

### spaces (planned, v0.1)

Inspired by ego-lite Spaces (idea only; ego-lite is closed source) and by BrowserOS parallel agent tabs (idea only; BrowserOS is AGPL-3.0).

A Space is a named, persistent, isolated browser environment:

- own browser profile directory: cookies, storage and logins never leak between Spaces
- own daemon and browser instance, addressable as `agent-browser --space <name> ...`
- survives restarts: an agent keeps its logins across runs
- lifecycle commands: `space create`, `space list`, `space inspect`, `space destroy`

Upstream `--session` already gives one daemon and browser per session; Spaces productize this with persistence, naming and management.

### actions (planned, v0.2)

From the original Asclepio Browser prototype (Electron + CDP, github.com/marlonferreira1800-hue/projetos-asclepio):

- fast path: run JavaScript in the page context (`Runtime.evaluate` over CDP), the same idea ego-lite uses for its speed claims, without shipping a custom Chromium
- fallback path: physical input events (`Input.dispatchMouseEvent`, `Input.dispatchKeyEvent`) for elements that resist synthetic JS events
- anti-ghost-click protocol: verify focus, visibility, hit-testing and post-click effect before reporting success
- Virtual DOM sync for React/Vue controlled inputs

### mcp (base working, extended later)

Upstream ships an MCP server with CLI parity. Asclepio extends it with Space management tools and replay reads, keeping CLI and MCP in sync as upstream does.

### skill (planned, v0.3)

The same packaging idea as ego-lite and upstream's own `npx skills add`: a SKILL.md that teaches any agent harness the Asclepio loop (open, snapshot, act, verify) plus Space workflows. Installing the skill is how an agent learns Asclepio; the CLI does the work.

### replay (planned, v1)

Inspired by BrowserOS session replay (idea only) and by the action cards of the original prototype: every action records its command, the snapshot refs it used, and before/after screenshots, so a human can audit what an agent did inside a Space.

### ui (planned, v2)

The visual shell from the original Asclepio Browser prototype, rebuilt to sit on top of the core daemon instead of its own CDP stack:

- three columns: task sidebar, agent conversation with action cards (proof thumbnails), live browser view
- ghost cursor showing physical input actions as they happen
- embedded LLM provider choice (Gemini, Claude) with an effort selector

## License boundaries

- Apache-2.0 code base: agent-browser. Asclepio stays Apache-2.0.
- MIT/Apache-2.0 projects (browser-use, playwright-mcp): ideas; code may be reused with attribution if ever needed.
- AGPL-3.0 projects (BrowserOS, lightpanda): concepts only, no code copied, so the repo stays Apache-2.0.
- ego-lite and Polar Browser are closed/commercial: concept inspiration only.

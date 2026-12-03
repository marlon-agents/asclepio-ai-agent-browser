# Asclepio AI Agent Browser: Roadmap

## v0: framing (this state)

- Repository created from the agent-browser code base (Apache-2.0, Vercel Labs), upstream README preserved at docs/asclepio/UPSTREAM-README.md
- README with vision, layers and a Credits & Inspiration section covering every project that shaped the design
- NOTICE with Apache-2.0 attribution
- Architecture and roadmap documents
- Layer directories scaffolded: spaces, actions, mcp, skill, ui

## v0.1: spaces

- `agent-browser --space <name>` maps to a named persistent profile directory
- `space create`, `space list`, `space inspect`, `space destroy`
- Logins persist across runs; two Spaces never share cookies or storage

## v0.2: actions engine

- Fast JS path over CDP `Runtime.evaluate`
- Physical input fallback with the anti-ghost-click protocol from the original prototype
- Virtual DOM sync for React/Vue inputs

## v0.3: skill

- SKILL.md packaging installable with `npx skills add`
- Teaches the Asclepio loop: open, snapshot, act, verify, inside a Space

## v1: replay and MCP extensions

- Per-action proof: command, refs, before/after screenshots
- MCP tools for Space management and replay reads, keeping CLI/MCP parity

## v2: ui shell

- Electron three-column shell on top of the core daemon
- Ghost cursor, action cards, embedded LLM provider with effort selector

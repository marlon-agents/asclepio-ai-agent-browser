# spaces

Named, persistent, isolated browser environments per agent: separate cookies, storage and logins. Inspired by ego-lite Spaces (concept only; closed source) and built on upstream agent-browser sessions plus `--profile` persistence.

## Status: v0.1 prototype

`space.mjs` is a Node wrapper that productizes upstream isolation primitives:

- one Space = one agent-browser session + one persistent profile directory
- profiles live under `~/.asclepio/spaces/<name>/` (override with `ASCLEPIO_SPACES_HOME`)
- `create`, `list`, `destroy`, and a passthrough that runs any agent-browser command inside a Space

```bash
node spaces/space.mjs create research
node spaces/space.mjs research open example.com
node spaces/space.mjs research snapshot -i
node spaces/space.mjs list
node spaces/space.mjs destroy research
```

Requires the `agent-browser` CLI on PATH. Design context: docs/asclepio/ARCHITECTURE.md. Native Rust integration into the CLI (a real `agent-browser space` command group and `--space` flag) is the next step in docs/asclepio/ROADMAP.md.

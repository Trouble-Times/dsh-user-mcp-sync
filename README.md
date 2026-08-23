# dsh-user-mcp-sync

User-level MCP server configuration auto-sync for [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) (dsh). Reads MCP server entries from external host configs — ZCode `cli/config.json` (`mcp.servers`), Claude Code and `.mcp.json` (`mcpServers`), plugin `.mcp.json` files, or inline entries — and mounts one `dsh-mcp-client` instance per entry, so the model sees `mcp__<serverName>__<tool>` tools without a hand-written `cordis.yml` row per server.

## Install

Add to your profile's `package.json` and restart the profile:

```json
{
  "dependencies": {
    "dsh-user-mcp-sync": "github:<your-github-user>/dsh-user-mcp-sync"
  },
  "dsh": {
    "profile": {
      "bundles": [ "...", "dsh-user-mcp-sync" ]
    }
  }
}
```

For local development use `"file:D:/AI/dsh-user-mcp-sync"` instead of the `github:` spec.

## Config

The bundle mounts one row `user-mcp-sync`. Tune it from your profile's own `cordis.patch.yml`:

```yaml
- id: user-mcp-sync
  config:
    exclude: ['reqable-mcp']      # server names to skip (list any name also declared in cordis.yml)
    failOnStartupError: false     # reject activation when a source cannot be read or a server fails startup
    sources:
      - kind: zcode
        path: '~/.zcode/cli/config.json'
```

Source kinds: `zcode` (`{ mcp: { servers } }`), `claude-code` and `mcp-json` (`{ mcpServers }`), `zcode-plugins` (a glob over plugin `.mcp.json` files), `inline` (debugging / migration). A server switched off in its host — `enabled: false` in ZCode, `disabled: true` in Claude Code — is skipped.

## Behavior

- Sources are read once at activation (startup and profile reload); v1 does no file watching.
- serverNames are reserved first-wins across sources; later duplicates warn and are skipped; malformed entries warn and are skipped; missing files, bad JSON, and missing servers keys log errors and reject activation only under `failOnStartupError`.
- Each entry mounts one `dsh-mcp-client` instance; a crashed server is taken over by mcp-client's own reconnect loop.
- A serverName also declared in `cordis.yml` collides through mcp-client's duplicate-`serverName` check and fails the later instance loud; list such names in `exclude`.

## Model Experience

Indirectly, through the @deepseek-ai/dsh-mcp-client instances this package mounts; mcp-client owns every model-facing tool registration the mounted servers expose.

#### KV Cache effect

Prefix-stable while the mounted mcp-client instances keep their discovered tool sets unchanged; a re-sync or a new mount that replaces a tool definition follows mcp-client's own KV-cache behavior.

## Known Limitations and Deferred Work

- **No live file watching** — sources are read at startup and profile reload only; incremental diffing and `user-mcp/change` invalidation are deferred to v2.
- **External formats carry no stability promise** — every format is interpreted in `src/adapters.ts`; `.mcp.json` / Claude Code act as the de-facto-standard fallback sources.
- **`zcode-plugins` is off by default** — plugin-injected servers often depend on host environment variables; enable the source explicitly and supply `env`.
- **`timeoutMs` is not mapped** — every mounted instance uses mcp-client's 60-second default.

## License

MIT
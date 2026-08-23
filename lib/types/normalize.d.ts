/**
 * Deterministic serverName derivation from external MCP server config keys.
 *
 * A `serverName` is the local namespace mcp-client puts in front of every
 * model-facing tool name (`mcp__<serverName>__<rawName>`). External keys must
 * map to that namespace without collisions, and the mapping must be a pure
 * function of the key so source order, re-syncs, and reloads never rename an
 * already-mounted server.
 * @module @deepseek-ai/dsh-user-mcp-sync/normalize
 */
/** Valid `serverName`; keys matching it are used verbatim. */
export declare const SERVER_NAME_PATTERN: RegExp;
/**
 * Stable local server namespace for one external config key.
 *
 * A key already matching `SERVER_NAME_PATTERN` is used verbatim. Any other key
 * has its invalid characters replaced with `_` and, because the rewrite changed
 * it, a deterministic 12-hex SHA-256 hash of the whole key is appended, so
 * distinct keys never collapse into one `serverName`. The result stays within
 * the 32-character budget.
 * @param key - the external config key (the object key under `mcp.servers` or
 * `mcpServers`).
 * @returns the `serverName` for this key.
 */
export declare function serverNameOf(key: string): string;
//# sourceMappingURL=normalize.d.ts.map
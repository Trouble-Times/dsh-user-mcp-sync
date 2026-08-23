/**
 * User-level MCP server configuration auto-sync plugin.
 *
 * Reads MCP server entries from external host configs — ZCode `cli/config.json`
 * (`mcp.servers`), Claude Code and `.mcp.json` (`mcpServers`), plugin `.mcp.json`
 * files, or inline entries — and mounts one `@deepseek-ai/dsh-mcp-client`
 * instance per entry, so the model sees `mcp__<serverName>__<tool>` tools
 * without a hand-written `cordis.yml` row per server. The plugin changes no
 * line of dsh-mcp-client and contributes no new capability seam: it is pure
 * composition orchestration, and mcp-client stays the only Consumer-role holder
 * ([mcp-client plugin Agent Note](../../.agents/notes/implemented/feature/2026-07-07-mcp-client-plugin.md)).
 *
 * Namespace plugin (named exports, no default export). Sources are read once at
 * activation — startup and plugin HMR; live file watching and incremental
 * diffing are deferred.
 * @module @deepseek-ai/dsh-user-mcp-sync
 */
import type { Context } from '@deepseek-ai/cordis';
import z from '@deepseek-ai/schemastery';
import { type Source } from './adapters.ts';
/** Cordis plugin name used by loader diagnostics. */
export declare const name = "user-mcp-sync";
/** Services required by this plugin. */
export declare const inject: readonly string[];
/** Plugin config: source ordering, exclusion, and startup failure policy. */
export interface Config {
    /** External sources read in order; a serverName is reserved first-wins. */
    sources: Source[];
    /** Server names to skip; list any name also declared in `cordis.yml`. */
    exclude: string[];
    /**
     * Reject activation when a source cannot be read or parsed, or when a
     * server's initial connection or tool discovery fails.
     */
    failOnStartupError: boolean;
}
/** Runtime schema for the sync plugin row. */
export declare const Config: z<Config>;
/**
 * Read, validate, and mount every configured source's server entries.
 *
 * Per-entry problems are logged and skipped; whole-source failures are logged
 * as errors and — with `failOnStartupError` — reject activation. Activation
 * completes only after every mounted server's initial tool discovery settles,
 * matching the static `cordis.yml` activation semantics.
 * @param ctx - the plugin context the mounted mcp-client instances attach to.
 * @param config - resolved source configuration.
 */
export declare function apply(ctx: Context, config: Config): Promise<void>;
//# sourceMappingURL=index.d.ts.map
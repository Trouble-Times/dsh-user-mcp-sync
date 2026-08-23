/**
 * Mount collected server entries as live dsh-mcp-client instances under one
 * plugin context.
 *
 * Activation awaits each instance's initial connection and tool discovery in
 * order, so consumers observe `mcp__<serverName>__<tool>` tools immediately
 * after the sync plugin activates — the same semantics as statically declaring
 * the rows in `cordis.yml` ([mcp-client plugin Agent Note](../../.agents/notes/implemented/feature/2026-07-07-mcp-client-plugin.md)).
 * Disposal tears down every mounted instance; the explicit rollback path
 * awaits each in reverse mount order.
 * @module @deepseek-ai/dsh-user-mcp-sync/mount
 */
import type { Context } from '@deepseek-ai/cordis';
import type { ServerEntry } from './adapters.ts';
/**
 * Every serverName currently mounted by this package on `ctx.root`.
 * @param ctx - any context of the root whose mounts to report.
 * @returns the live server names in mount order.
 */
export declare function liveMountedServerNames(ctx: Context): string[];
/**
 * Mount every entry as an mcp-client instance and block until the initial
 * connection and tool discovery settle for each, in mount order.
 *
 * Each instance is a separate Cordis fiber under this context, so disposing
 * the sync fiber disposes them in reverse mount order, and a startup rejection
 * rolls back the already-mounted instances before propagating. Per-server
 * startup failure follows mcp-client's own semantics: with
 * `failOnStartupError` false the failure logs and enters mcp-client's
 * reconnect loop; with it true the failing fiber rejects and the whole sync
 * fiber rolls back.
 * @param ctx - the plugin context owning the mounted instances.
 * @param entries - ordered server entries to mount.
 * @param failOnStartupError - reject activation on a server's startup failure.
 */
export declare function mountServers(ctx: Context, entries: readonly ServerEntry[], failOnStartupError: boolean): Promise<void>;
//# sourceMappingURL=mount.d.ts.map
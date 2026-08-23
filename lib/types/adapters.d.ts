/**
 * Adapters from external MCP server config formats to dsh-mcp-client configs.
 *
 * The formats read here — ZCode `cli/config.json`, Claude Code and `.mcp.json`
 * `mcpServers`, and plugin `.mcp.json` files — carry no stability promise, so
 * every entry is validated at the file boundary and mapped onto the mcp-client
 * config surface explicitly. A format drift is fixed in this module and nowhere
 * else.
 * @module @deepseek-ai/dsh-user-mcp-sync/adapters
 */
import type { Config as ClientConfig } from '@deepseek-ai/dsh-mcp-client';
/** One mcp-client config this package will mount, keyed by its server namespace. */
export interface ServerEntry {
    /** Local server namespace registered on `ctx.tools` via mcp-client. */
    readonly serverName: string;
    /** The mcp-client config this entry maps to; mcp-client re-validates it at fiber construction. */
    readonly clientConfig: ClientConfig;
}
/** How one raw external server entry resolved. */
export type AdaptedServer = {
    readonly kind: 'mount';
    readonly entry: ServerEntry;
} | {
    readonly kind: 'skip';
    readonly reason: 'disabled';
} | {
    readonly kind: 'problem';
    readonly message: string;
};
/** One inline server entry, mirroring the Claude Code entry shape. */
export interface InlineServer {
    /** External config key used to derive the serverName. */
    readonly key: string;
    /** Raw entry value, validated like any other external entry. */
    readonly config: unknown;
}
/** A source of external MCP server entries, as configured on the plugin row. */
export type Source = {
    readonly kind: 'zcode';
    readonly path: string;
} | {
    readonly kind: 'claude-code';
    readonly path: string;
} | {
    readonly kind: 'mcp-json';
    readonly path: string;
} | {
    readonly kind: 'zcode-plugins';
    readonly glob: string;
} | {
    readonly kind: 'inline';
    readonly servers: readonly InlineServer[];
};
/** What one configured source resolved to. */
export interface SourceResult {
    /** Validated entries ready to mount. */
    readonly entries: readonly ServerEntry[];
    /** Per-entry problems and duplicates, one line each for the log. */
    readonly problems: readonly string[];
    /** Whole-source failures (missing file, bad JSON); fatal only when so configured. */
    readonly fatal: readonly string[];
}
/** Every source collected in order, deduplicated and filtered. */
export interface Collection {
    /** Entries to mount; a serverName appears at most once. */
    readonly entries: readonly ServerEntry[];
    /** Problems from every source, one line each for the log. */
    readonly problems: readonly string[];
    /** Whole-source failures from every source. */
    readonly fatal: readonly string[];
}
/**
 * Expand a leading `~` to the user's home directory.
 * @param path - a filesystem path, possibly starting with `~/`.
 * @returns the path with `~` replaced; other paths are unchanged.
 */
export declare function expandHome(path: string): string;
/**
 * Validate one raw external server entry and map it to an mcp-client config.
 *
 * The entry shapes of ZCode and Claude Code differ only in which key opens the
 * servers map and in ZCode's optional `type` field; one entry shape is
 * validated here for all of them. A `type` field decides the transport when
 * present; without one, a command selects stdio and a url selects Streamable
 * HTTP.
 * @param key - the server's key in the external servers map.
 * @param value - the raw entry value (untyped JSON from a host config).
 * @returns the resolved server, a deliberate skip, or a per-entry problem.
 */
export declare function adaptServer(key: string, value: unknown): AdaptedServer;
/**
 * Expand a filesystem glob restricted to `*` single-path-segment wildcards.
 *
 * The supported grammar is what the `zcode-plugins` source needs: a pattern
 * under `~/.zcode/cli/plugins/cache` with one `*` segment per directory level,
 * ending in `.mcp.json`. `**` is not supported. An absolute prefix — `/` or a
 * drive letter followed by a separator — is preserved as the root so Windows
 * paths never lose their separator between segments.
 * @param pattern - an absolute or `~`-leading pattern.
 * @returns the files the pattern matches, in directory-scan order.
 */
export declare function expandGlob(pattern: string): string[];
/**
 * Read one configured source and adapt every entry it defines.
 * @param source - the configured source.
 * @returns ordered entries, per-entry problems, and source-level failures.
 */
export declare function readSource(source: Source): SourceResult;
/**
 * Collect and map every server entry across the configured sources.
 *
 * Sources apply in order and reserve each serverName first-wins; a later
 * duplicate warns and is skipped. `exclude` drops a name before it is
 * considered, so a statically declared mcp-client row keeps its namespace.
 * @param config - the resolved plugin config.
 * @returns the mountable entries plus problems and source-level failures.
 */
export declare function collectEntries(config: {
    readonly sources: readonly Source[];
    readonly exclude: readonly string[];
}): Collection;
//# sourceMappingURL=adapters.d.ts.map
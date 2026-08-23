//#region ../../mcp/user-mcp-sync/lib/types/invariant.js
/**
* Package-owned invariant companion for `@deepseek-ai/dsh-user-mcp-sync`.
* @module @deepseek-ai/dsh-user-mcp-sync/invariant
*/
const PACKAGE_NAME = "@deepseek-ai/dsh-user-mcp-sync";
/** Cordis companion plugin name. */
const name = "user-mcp-sync-invariant";
/** Service required before the companion can reserve package ownership. */
const inject = ["invariants"];
/**
* No runtime invariant: the sync package contributes only through the
* dsh-mcp-client instances it mounts, and mcp-client owns every
* server-to-tool registration; the sync layer keeps no independent tool state.
*/
const install = () => {};
/**
* Register this package's invariant companion.
* @param ctx - Cordis context carrying the invariant service.
* @returns the installed registration's disposer after setup succeeds.
*/
const apply = (ctx) => Promise.resolve(ctx.invariants.register(PACKAGE_NAME, install));
//#endregion
export { apply, inject, name };

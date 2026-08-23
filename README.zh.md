# dsh-user-mcp-sync

用户级 MCP 服务器配置自动同步插件，适用于 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness)（dsh）。从外部宿主配置中读取 MCP 服务器条目——ZCode `cli/config.json`（`mcp.servers`）、Claude Code 与 `.mcp.json`（`mcpServers`）、插件 `.mcp.json` 文件或 inline 条目——并为每个条目挂载一个 `dsh-mcp-client` 实例，模型因此可以看到 `mcp__<serverName>__<tool>` 工具，而无需为每个服务器手写 `cordis.yml` 行。

## 安装

加入 profile 的 `package.json` 并重启 profile：

```json
{
  "dependencies": {
    "dsh-user-mcp-sync": "github:<你的GitHub用户名>/dsh-user-mcp-sync"
  },
  "dsh": {
    "profile": {
      "bundles": [ "...", "dsh-user-mcp-sync" ]
    }
  }
}
```

本地开发时用 `"file:D:/AI/dsh-user-mcp-sync"` 代替 `github:` spec。

## 配置

bundle 会挂载一行 `user-mcp-sync`。在 profile 自己的 `cordis.patch.yml` 里覆盖：

```yaml
- id: user-mcp-sync
  config:
    exclude: ['reqable-mcp']      # 跳过的服务器名（凡在 cordis.yml 声明过的名称都须列出）
    failOnStartupError: false     # 来源读取失败或服务器启动失败时拒绝激活
    sources:
      - kind: zcode
        path: '~/.zcode/cli/config.json'
```

来源种类：`zcode`（`{ mcp: { servers } }`）、`claude-code` 与 `mcp-json`（`{ mcpServers }`）、`zcode-plugins`（插件 `.mcp.json` 文件的 glob）、`inline`（调试 / 迁移）。宿主侧关闭的服务器——ZCode 的 `enabled: false`、Claude Code 的 `disabled: true`——会被跳过。

## 行为

- 来源只在激活时读取一次（启动与 profile 重载）；v1 不做文件 watch。
- serverName 跨来源按顺序先到先得；后出现的重复 warn + 跳过；畸形条目 warn + 跳过；文件缺失、坏 JSON、缺 servers 键会记录错误日志，且仅在 `failOnStartupError` 下拒绝激活。
- 每个条目挂载一个 `dsh-mcp-client` 实例；崩溃的服务器由 mcp-client 的重连循环接管。
- 同时声明在 `cordis.yml` 中的 serverName 会经 mcp-client 的重复 `serverName` 检查让后装实例 fail loud；此类名称须列入 `exclude`。

## Model Experience

Indirectly, through the @deepseek-ai/dsh-mcp-client instances this package mounts; mcp-client owns every model-facing tool registration the mounted servers expose.

#### KV Cache effect

Prefix-stable while the mounted mcp-client instances keep their discovered tool sets unchanged; a re-sync or a new mount that replaces a tool definition follows mcp-client's own KV-cache behavior.

## 已知限制与延后工作

- **无实时文件 watch** —— 来源只在启动与 profile 重载时读取；增量 diff 与 `user-mcp/change` 失效机制延后到 v2。
- **外部格式无稳定性承诺** —— 每种格式只在 `src/adapters.ts` 中解释；`.mcp.json` / Claude Code 是事实标准兜底来源。
- **`zcode-plugins` 默认关闭** —— 插件注入的服务器常依赖宿主环境变量；需显式开启来源并提供 `env`。
- **`timeoutMs` 不映射** —— 每个挂载实例都使用 mcp-client 的 60 秒默认值。

## 许可证

MIT
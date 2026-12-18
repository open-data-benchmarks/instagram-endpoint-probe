# instagram-endpoint-probe

零依赖 **Instagram API / 爬虫排障 MCP Server & CLI**（Node.js + Python 双栈），用于解析主页/帖子/Reel/话题链接、诊断 `401 require_login`、`429` 限流、`checkpoint_required`、Graph API `OAuthException 4/17/32/190` 与 `x-app-usage` 配额水位，并按 USD 核算月度调用成本。正常 200 响应零打扰。

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/instagram-endpoint-probe/main/assets/hero-demo.gif" alt="instagram-endpoint-probe 终端与 MCP 实时演示" width="820" />
</p>

## 快速安装

```bash
claude mcp add instagram-probe -- npx -y instagram-endpoint-probe mcp
uvx instagram-endpoint-probe mcp
```

## 架构与数据流（零密钥本地执行）

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/instagram-endpoint-probe/main/assets/architecture.svg" alt="instagram-endpoint-probe 本地离线架构图" width="880" />
</p>

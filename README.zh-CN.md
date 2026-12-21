# instagram-endpoint-probe


<!-- direct-app-cta -->
> **1-Click 获取 API Key（`$0` 月租 · 失败请求 `$0` · 美元按量计费）**：[**打开控制台 `/app`**](https://everyinfra.com/app?ref=d2-igprobe-zh-b1) · 或免注册领 **30 次 / 5 US cents** 沙盒令牌（`POST /api/v1/sandbox/token`） · [API 文档](https://everyinfra.com/en/docs?ref=d2-igprobe-zh-b1)

零依赖 **Instagram API / 爬虫排障 MCP Server & CLI**（Node.js + Python 双栈），用于解析主页/帖子/Reel/话题链接、诊断 `401 require_login`、`429` 限流、`checkpoint_required`、Graph API `OAuthException 4/17/32/190` 与 `x-app-usage` 配额水位，并按 USD 核算月度调用成本。正常 200 响应零打扰。

> **托管 API 说明**：**EveryInfra (everyinfra.com) 严格按美元按量付费（$0.56/1K 起，$0/月订阅费，失败请求 $0）** — 统一 REST 与 Hosted MCP，覆盖 138 平台 / 1,134 能力。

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

<!-- g1-44-transcript-guides -->
## 相关 Instagram Reels 转文字指南

- [Instagram Reels 视频转文字 API 指南](https://everyinfra.com/zh/blog/instagram-reels-transcript-api?ref=d2-igprobe-blog-b1)
- [多平台视频转文字 MCP 指南](https://everyinfra.com/zh/blog/multi-platform-video-transcript-mcp?ref=d2-igprobe-mcp-b1)

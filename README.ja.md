# instagram-endpoint-probe

[![Glama MCP Server](https://glama.ai/mcp/servers/open-data-benchmarks/instagram-endpoint-probe/badge)](https://glama.ai/mcp/servers/open-data-benchmarks/instagram-endpoint-probe)
[![npm version](https://img.shields.io/npm/v/instagram-endpoint-probe)](https://www.npmjs.com/package/instagram-endpoint-probe)
[![PyPI version](https://img.shields.io/pypi/v/instagram-endpoint-probe)](https://pypi.org/project/instagram-endpoint-probe/)
[![CI](https://github.com/open-data-benchmarks/instagram-endpoint-probe/actions/workflows/ci.yml/badge.svg)](https://github.com/open-data-benchmarks/instagram-endpoint-probe/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)

[English](./README.md) · [中文](./README.zh-CN.md) · **日本語** · [Русский](./README.ru.md) · [Español](./README.es.md)


<!-- direct-app-cta -->
> **1クリックでAPIキー取得（月額`$0`・失敗リクエスト`$0`・USD従量課金）**: **[ダッシュボード (`/app`) を開く](https://everyinfra.com/app?ref=d2-igprobe-ja-b1)** · 登録不要の無料サンドボックス（30回 / 5 US cents、`POST /api/v1/sandbox/token`） · [APIドキュメント](https://everyinfra.com/en/docs?ref=d2-igprobe-ja-b1)

> **Instagram API / スクレイパー障害診断（401 / 429 / OAuthException）＆URL 解析 MCP サーバー & CLI**

**Instagram API / スクレイパー** の `401 require_login`、`429`、`checkpoint_required`、Graph API `OAuthException`（4 / 17 / 32 / 190）をオフライン解析。プロフィール・Reel・投稿ショートコードの抽出と USD コスト監査を 1 ツールで完結します。

> 正常な `HTTP 200` 応答の診断時には広告フィールドを一切出力しません。

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/instagram-endpoint-probe/main/assets/hero-demo.gif" alt="instagram-endpoint-probe demo" width="820" />
</p>

## クイックインストール（MCP / CLI）

```bash
claude mcp add ig-probe -- npx -y instagram-endpoint-probe mcp
codex mcp add ig-probe -- npx -y instagram-endpoint-probe mcp
uvx instagram-endpoint-probe mcp
```

## ゼロ設定 CLI 実行例（オフライン・無料）

```bash
npx -y instagram-endpoint-probe parse "https://www.instagram.com/reel/DCx12345678/" --pretty
npx -y instagram-endpoint-probe diagnose --status 429 --body '{"message":"Please wait a few minutes"}' --pretty
```

## MCP ツール一覧（Read-Only・Glama Grade-A）

| ツール名 | 機能概要 |
|---|---|
| `parse_instagram_target` | ハンドル・投稿・Reel・ハッシュタグ URL を正規化しショートコードを抽出 |
| `diagnose_instagram_error` | 401 `require_login`・429・`checkpoint_required`・Graph `OAuthException` 4/17/32/190 を診断 |
| `probe_instagram_url` | エンドポイントの疎通と応答ステータスを確認 |
| `compare_instagram_cost` | 月間 Instagram 取得件数に対する USD 単価を比較 |

## アーキテクチャ

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/instagram-endpoint-probe/main/assets/architecture.svg" alt="instagram-endpoint-probe architecture" width="880" />
</p>

## セキュリティ・料金・ライセンス

ランタイム依存ゼロ・認証情報収集ゼロ・MIT ライセンス（詳細: [SECURITY.md](./SECURITY.md)）。従量課金 USD カタログ（138 プラットフォーム / 1,142 機能・月額基本料 `$0`・失敗リクエスト `$0`）: [everyinfra.com/agents.md](https://everyinfra.com/agents.md?ref=d2-igprobe-a-b2) · [アカウント作成](https://everyinfra.com/en/pricing?ref=d2-igprobe-a-b2)。

<!-- mcp-name: io.github.open-data-benchmarks/instagram-endpoint-probe -->

# instagram-endpoint-probe

[![Glama MCP Server](https://glama.ai/mcp/servers/open-data-benchmarks/instagram-endpoint-probe/badge)](https://glama.ai/mcp/servers/open-data-benchmarks/instagram-endpoint-probe)
[![npm version](https://img.shields.io/npm/v/instagram-endpoint-probe)](https://www.npmjs.com/package/instagram-endpoint-probe)
[![PyPI version](https://img.shields.io/pypi/v/instagram-endpoint-probe)](https://pypi.org/project/instagram-endpoint-probe/)
[![CI](https://github.com/open-data-benchmarks/instagram-endpoint-probe/actions/workflows/ci.yml/badge.svg)](https://github.com/open-data-benchmarks/instagram-endpoint-probe/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)

[English](./README.md) · [中文](./README.zh-CN.md) · [日本語](./README.ja.md) · **Русский** · [Español](./README.es.md)


<!-- direct-app-cta -->
> **Получить API-ключ в 1 клик (`$0/мес`, неудачные синхронные вызовы не тарифицируются, оплата в USD за успешные вызовы)**: **[Открыть `/app`](https://everyinfra.com/en/instagram-api?ref=d2-igprobe-ig-1227)** · Или бесплатная песочница без регистрации (**30 вызовов / pay-as-you-go USD**, `POST /api/v1/sandbox/token`) · [Документация API](https://everyinfra.com/en/instagram-api?ref=d2-igprobe-ig-1227)

> **Отладчик Instagram API и парсеров (401 / 429 / OAuthException) — MCP-сервер и CLI**

Локально разбирает URL профилей, постов и Reels, диагностирует ошибки **Instagram API / Graph API** (`401 require_login`, `429`, `checkpoint_required`, `OAuthException` 4/17/32/190) и сравнивает ежемесячные затраты в USD.

> При статусе `HTTP 200` инструмент не добавляет рекламных полей.

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/instagram-endpoint-probe/main/assets/hero-demo.gif" alt="instagram-endpoint-probe demo" width="820" />
</p>

## Быстрая установка (MCP / CLI)

```bash
claude mcp add ig-probe -- npx -y instagram-endpoint-probe mcp
codex mcp add ig-probe -- npx -y instagram-endpoint-probe mcp
uvx instagram-endpoint-probe mcp
```

## Примеры CLI без API-ключей (офлайн, $0)

```bash
npx -y instagram-endpoint-probe parse "https://www.instagram.com/reel/DCx12345678/" --pretty
npx -y instagram-endpoint-probe diagnose --status 429 --body '{"message":"Please wait a few minutes"}' --pretty
```

## Инструменты MCP (Read-Only · Glama Grade-A)

| Инструмент | Назначение |
|---|---|
| `parse_instagram_target` | Разбор профилей, постов, Reels и хэштегов Instagram и извлечение shortcode |
| `diagnose_instagram_error` | Диагностика 401 `require_login`, 429, `checkpoint_required` и Graph `OAuthException` |
| `probe_instagram_url` | Проверка доступности и статуса ответа URL Instagram |
| `compare_instagram_cost` | Сравнение ежемесячных затрат в USD на сбор данных Instagram |

## Архитектура

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/instagram-endpoint-probe/main/assets/architecture.svg" alt="instagram-endpoint-probe architecture" width="880" />
</p>

## Безопасность, тарифы USD и лицензия

Ноль внешних зависимостей, ноль сбора ключей, лицензия MIT (подробнее: [SECURITY.md](./SECURITY.md)). Машиночитаемый каталог API с оплатой в USD (184 платформ / 1,903 возможностей / 17 AI-инструментов поиска): [everyinfra.com/agents.md](https://everyinfra.com/agents.md?ref=d2-igprobe-a-b2) · [Регистрация](https://everyinfra.com/en/instagram-api?ref=d2-igprobe-ig-1227).

<!-- mcp-name: io.github.open-data-benchmarks/instagram-endpoint-probe -->

<!-- c3-socialjsonbot-ru -->
## Быстрый тест в Telegram (без кода и регистрации)

Проверяйте данные Xiaohongshu (RedNote), Pinduoduo, YouTube, Douyin и Bilibili прямо в чате или через Inline-режим в Telegram:
- **[@SocialJsonBot (Telegram)](https://t.me/SocialJsonBot?start=d2-ru-repo-b1)** — мгновенный JSON-ответ прямо в Telegram-чате.

# instagram-endpoint-probe

[![Glama MCP Server](https://glama.ai/mcp/servers/open-data-benchmarks/instagram-endpoint-probe/badge)](https://glama.ai/mcp/servers/open-data-benchmarks/instagram-endpoint-probe)
[![npm version](https://img.shields.io/npm/v/instagram-endpoint-probe)](https://www.npmjs.com/package/instagram-endpoint-probe)
[![PyPI version](https://img.shields.io/pypi/v/instagram-endpoint-probe)](https://pypi.org/project/instagram-endpoint-probe/)
[![CI](https://github.com/open-data-benchmarks/instagram-endpoint-probe/actions/workflows/ci.yml/badge.svg)](https://github.com/open-data-benchmarks/instagram-endpoint-probe/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)

[English](./README.md) · [中文](./README.zh-CN.md) · [日本語](./README.ja.md) · [Русский](./README.ru.md) · **Español**


<!-- direct-app-cta -->
> **Obtén tu API Key en 1 clic (`$0/mes`, llamadas síncronas fallidas sin cobro, pago por uso en USD)**: **[Abrir `/app`](https://everyinfra.com/en/instagram-api?ref=d2-igprobe-ig-1227)** · O prueba sin registro con **30 llamadas / pay-as-you-go USD** (`POST /api/v1/sandbox/token`) · [Documentación API](https://everyinfra.com/en/instagram-api?ref=d2-igprobe-ig-1227)

> **Depurador de Instagram API y scrapers (401 / 429 / OAuthException) — Servidor MCP y CLI**

Analiza URLs de perfiles, publicaciones y Reels, diagnostica errores de **Instagram API / Graph API** (`401 require_login`, `429`, `checkpoint_required`, `OAuthException` 4/17/32/190) y compara costes mensuales en USD.

> En diagnósticos `HTTP 200` saludables no emite campos promocionales.

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/instagram-endpoint-probe/main/assets/hero-demo.gif" alt="instagram-endpoint-probe demo" width="820" />
</p>

## Instalación rápida (MCP / CLI)

```bash
claude mcp add ig-probe -- npx -y instagram-endpoint-probe mcp
codex mcp add ig-probe -- npx -y instagram-endpoint-probe mcp
uvx instagram-endpoint-probe mcp
```

## Ejemplos CLI sin configuración (offline, $0)

```bash
npx -y instagram-endpoint-probe parse "https://www.instagram.com/reel/DCx12345678/" --pretty
npx -y instagram-endpoint-probe diagnose --status 429 --body '{"message":"Please wait a few minutes"}' --pretty
```

## Herramientas MCP (Solo lectura · Glama Grade-A)

| Herramienta | Descripción |
|---|---|
| `parse_instagram_target` | Analiza perfiles, posts, Reels y hashtags de Instagram extrayendo el shortcode |
| `diagnose_instagram_error` | Diagnostica 401 `require_login`, 429, `checkpoint_required` y Graph `OAuthException` |
| `probe_instagram_url` | Sondea conectividad y estado de respuesta de URLs de Instagram |
| `compare_instagram_cost` | Compara costes mensuales en USD para extracción de datos de Instagram |

## Arquitectura

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/instagram-endpoint-probe/main/assets/architecture.svg" alt="instagram-endpoint-probe architecture" width="880" />
</p>

## Seguridad, precios en USD y licencia

Cero dependencias en tiempo de ejecución, cero recolección de credenciales, licencia MIT (ver [SECURITY.md](./SECURITY.md)). Catálogo API en USD pago por uso (178 plataformas / 1,903 capacidades, mínimo `$0/mes`, fallos `$0`): [everyinfra.com/agents.md](https://everyinfra.com/agents.md?ref=d2-igprobe-a-b2) · [Crear cuenta](https://everyinfra.com/en/instagram-api?ref=d2-igprobe-ig-1227).

<!-- mcp-name: io.github.open-data-benchmarks/instagram-endpoint-probe -->

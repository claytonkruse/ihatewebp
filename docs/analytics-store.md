# First-party analytics store

ihatewebp records **aggregate pageviews only** (URL path + tool-page flag). No cookies, visitor IDs, IPs, or file contents are stored.

The Vercel app proxies collect/read through `/api/analytics/*`. Durable counters live on a small HTTPS service (preferred: Clayton’s VPS). Upstash Redis REST is an optional fallback.

## Vercel env

| Variable | Required | Purpose |
| --- | --- | --- |
| `ANALYTICS_STORE_URL` | for durable prod | HTTPS base URL of the counter service (no trailing slash) |
| `ANALYTICS_STORE_TOKEN` | for durable prod | Bearer token; **server-only**, never `PUBLIC_` |
| `ANALYTICS_UPSTASH_REDIS_REST_URL` | optional | Upstash Redis REST URL |
| `ANALYTICS_UPSTASH_REDIS_REST_TOKEN` | optional | Upstash Redis REST token |
| `PUBLIC_ANALYTICS_ENABLED` | optional | Set `false` to disable client beacons |

Without a durable backend, counters use in-process memory (local `vite dev` / single instance only). The `/analytics/` UI labels that honestly.

## Counter API contract

Base: `ANALYTICS_STORE_URL`  
Auth on every request: `Authorization: Bearer <ANALYTICS_STORE_TOKEN>`

### `POST /v1/pageview`

```json
{ "path": "/convert/png/", "isTool": true }
```

- `path` — allowlisted site path (trailing slash)
- `isTool` — when true, also increment tool-page aggregates
- Response: `204` or `{ "ok": true }`
- Store **only** increments integers (totals, per-path, per-day UTC, per-tool path). Do not log IP/UA/body beyond these fields.

### `GET /v1/public`

```json
{
  "pageviews": 1234,
  "toolViews": 567,
  "period": "all time",
  "updatedAt": "2026-04-09T12:00:00.000Z",
  "pages": [{ "path": "/convert/png/", "pageviews": 400 }],
  "tools": [{ "path": "/convert/png/", "pageviews": 400 }],
  "days": [{ "day": "2026-04-09", "pageviews": 50 }]
}
```

- Return top pages/tools (order by pageviews desc is fine; the app re-sorts and caps at 15)
- `days`: recent UTC days (app keeps last 30)
- Aggregates only — no visitor lists

## VPS setup notes (Hetzner)

Cloud agents cannot resolve `hetzner-arch` from the Cursor VM. A MacBook worker SSHs to the VPS and should:

1. Run a tiny HTTPS service implementing the contract above (Redis or SQLite behind it is fine)
2. Put TLS in front (Caddy/nginx)
3. Restrict write/read with the shared bearer token
4. Report the public `https://…` base URL + token to bind as `ANALYTICS_STORE_URL` / `ANALYTICS_STORE_TOKEN` on Vercel (Production + Preview), then redeploy PR #15 / master

## Vercel project settings

This app uses `@sveltejs/adapter-vercel`. In the Vercel project:

- Framework Preset: **SvelteKit**
- **Clear** any legacy Output Directory left over from `adapter-static` (`build`)

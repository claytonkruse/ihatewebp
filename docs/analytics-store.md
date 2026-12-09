# First-party analytics store

ihatewebp records **aggregate pageviews only** (URL path + tool-page flag). No cookies, visitor IDs, IPs, or file contents are stored.

The static site is built with `adapter-static` into `build/`. Collect/read run as top-level Vercel serverless functions under `api/analytics/*` (and via Vite middleware during `pnpm dev`). Durable counters live on Clayton’s VPS behind an **Upstash-compatible Redis REST** `/pipeline` API.

## Preferred durable backend (Hetzner VPS)

| Variable | Value |
| --- | --- |
| `ANALYTICS_UPSTASH_REDIS_REST_URL` | `https://vps.clayk.cc/ihatewebp-analytics` |
| `ANALYTICS_UPSTASH_REDIS_REST_TOKEN` | Bearer token from the VPS service `.env` (retrieve via SSH to `hetzner-arch`; do not commit) |

Set both on Vercel (Production + Preview), then redeploy. The app speaks Upstash Redis REST:

- `POST {base}/pipeline` with `Authorization: Bearer <token>`
- Body: JSON array of Redis commands, e.g. `[["INCR","ihatewebp:analytics:pageviews"], …]`
- Response: `[{ "result": … }, …]`

Hosted Upstash Cloud is **not** required — the VPS endpoint is the production store.

## Optional alternate: generic HTTPS counter

| Variable | Purpose |
| --- | --- |
| `ANALYTICS_STORE_URL` | HTTPS base of a `/v1/pageview` + `/v1/public` service |
| `ANALYTICS_STORE_TOKEN` | Bearer token |

Used only when Redis REST env vars are unset. Contract:

### `POST /v1/pageview`

```json
{ "path": "/convert/png/", "isTool": true }
```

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

## Other env

| Variable | Purpose |
| --- | --- |
| `PUBLIC_ANALYTICS_ENABLED` | Set `false` to disable client beacons |

Without a durable backend, counters use in-process memory (local `vite dev` / single instance only). The `/analytics/` UI labels that honestly.

## Vercel project settings

- Output Directory: `build` (from `adapter-static`)
- Serverless functions from the repo-root `api/analytics/*.js` (CommonJS) are picked up beside the static export
- `vercel.json` sets `outputDirectory: "build"` and `framework: null` so the project stays on the static Output Directory used by master (avoids Build Output API / SvelteKit `/api` conflicts)

# AppleHouse — frontendd

React 18 + Vite storefront and admin for AppleHouse. Frontend only: the backend
lives in `../applehousebe` (Java / Spring Boot).

## Run

```bash
npm ci
npm run dev          # http://localhost:3005
```

`package-lock.json` installs cleanly (979 packages) and `npm run build` passes.
The `--legacy-peer-deps` advice in the old `.README` is stale; ignore it unless
you change the Tailwind versions, where `tailwindcss` 3 and `@tailwindcss/vite`
4 are both declared.

Other scripts: `npm run build`, `npm run preview`, `npm run lint`.

## Configuration

Copy `.env.example` to `.env`:

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | Legacy API base URL. `/api/v1` is appended; point this to the mock server while the Java API is incomplete. |
| `VITE_CATEGORY_API_URL` | Java backend base URL for category CRUD. `/api/categories` is appended (no `/api/v1`). Leave blank for local development; set the Java origin in production. |
| `VITE_CATEGORY_API_PROXY_TARGET` | Java backend origin for the Vite development proxy. Defaults to `http://localhost:8080`. |
| `VITE_SOCKET_URL` | Socket.IO server, normally the same origin as the API. |
| `VITE_PORT` | Dev server port (3005). |
| `VITE_GOONG_MAP_KEY` | Goong Maps — address picker. |
| `VITE_GOONG_API_KEY` | Goong geocoding. |

`.env` is gitignored and holds live Goong keys. Keep it that way.

## Backend

There is no backend in this repo any more. `../applehousebe` is being rebuilt in
Java, and `../_reference/` documents what it has to provide:

- `integration-contract.md` — response envelope, auth headers, CORS, sockets, ports.
- `fe-endpoints.md` — the 165 endpoints this app calls.

The existing Java category controller serves `/api/categories` on Spring Boot's
default port 8080 and returns raw JSON. In development, Vite proxies that path
to Java to avoid browser CORS restrictions. For production, set
`VITE_CATEGORY_API_URL` and configure Java CORS for the frontend origin. The
remaining legacy API calls still use `VITE_API_URL + /api/v1` and the response
envelope expected by the old UI.

## Running without a backend

`mock-api/` is a zero-dependency Node stand-in for the legacy API, so old
screens can still be opened while the Java service is being built. It serves
port 8000 with the old response envelope, CORS and seeded products. Category
requests go directly to the Java API instead.

```bash
npm run dev:mock     # mock on :8000 + vite on :3005
```

Or in two terminals: `npm run mock`, then `npm run dev`.

The mock logs one line per request. Lines prefixed `?` are endpoints it has no
handler for — they fall through to an empty `metadata`, and they are exactly
what the Java backend still has to implement. Browsing the storefront currently
produces none.

## Layout

```
src/
  component/   shared components
  config/      axios instance + the full API call surface (api.jsx)
  layout/      page shells
  pages/       routed screens
  redux/       store and slices
  router.jsx   routes
  socket/      socket.io client
  locales/     i18n (vi, en)
  style/ utils/ assets/
```

# Card Edge — Project Context

Handover document for the Card Edge app (Expo / React Native sports-card marketplace scanner).
Read this first in a new session, then read `AGENTS.md` for working rules.

## What the app is

Card Edge scans sports-card marketplace listings, matches them to a canonical card
catalog, and ranks them as "opportunities" using comps, marketplace fees and shipping.

- App entry: `app/_layout.tsx`, tabs in `app/(tabs)/` (`index` = Deals, `search`, `watchlist`, `alerts`, `connectors`).
- State: `src/store/useAppStore.ts` (zustand + AsyncStorage persistence under key `cardedge-store`).
- Server: `server/index.mjs` (static file server + `/api/*`), bundled from `src/server/entry.ts` into `server/api/index.mjs`.
- Deploy: Render (`render.yaml`), branch `master`, auto-deploy via `.github/workflows/deploy-render.yml`.
- Production URL: `https://card-edge.onrender.com`.
- The manifest no longer sends an `expoGo.username`. Expo Go compares that value with the
  account signed in on the phone and aborts the launch on a mismatch, so it must stay unset
  (Metro never sends one).

## Layout / artwork decisions

- The Deals feed renders inside a **card slab frame** (`src/components/SlabFrame.tsx` +
  `assets/images/slab-{header,left,right,bottom}.png`). Only the interior list scrolls.
- Branding is a monogram/wordmark banner: `assets/images/header.jpg`, `assets/images/monogram.png`.
  The old full-slab `logo.png` was removed.
- `scripts/build-native.mjs` publishes **both** hashed web asset names and unhashed native
  asset names. **Never delete `dist/assets/assets` or `dist/assets/node_modules`** — they hold the
  web export's hashed files, and removing them makes image requests fall through to the SPA
  HTML so the slab artwork silently disappears.

## Query matching (why the feed used to show only 3 deals)

Original behaviour: `app/(tabs)/search.tsx` wrote every keystroke into `filters.query`, the
filter was persisted in AsyncStorage, and both client and server filtered on a lossy
haystack (`title + player + set + cardNumber + parallel`) with strict AND-token matching.
No aliases, no year, no grade. Result: `wemby prizm` → 0, `psa 9 prizm` → 0.

Fix — new shared matcher `src/lib/queryMatch.ts`:

- `PLAYER_ALIASES` / `aliasesFor` (shared with `src/lib/ai.ts`).
- `SET_KEYWORDS` (shared set vocabulary).
- `buildHaystack()` — player + aliases + surname + first name + set + year + card number +
  parallel + sport + grader/grade + title + description.
- `tokenMatches()` — word-boundary aware.
- `filterByQuery()` — progressive relaxation: grade → parallel → year → card number → set.
- `resolveQueryToCard()` — free text → canonical catalog identity.

Used by `src/server/entry.ts`, `src/lib/adapters/mockAdapter.ts` and `src/store/useAppStore.ts`.

Current counts (rebuilt local server, `/api/scan`):

| query | results |
|---|---|
| (empty) | 272 |
| `mbappe prizm` | 22 |
| `wemby prizm` | 8 |
| `ohtani prizm` | 9 |
| `messi prizm` | 17 |
| `psa 9 prizm` | 24 |
| `2023 prizm` | 46 |
| `curry chrome` | 16 |
| `lebron` | 3 |
| `wemby` | 8 |

## Visible filters

The Deals page shows removable chips for query, min ROI, price range, sports, condition,
min confidence, free shipping and **live only**, plus a **Clear all** action
(`app/(tabs)/index.tsx`, `applyFilters()` in `src/store/useAppStore.ts`).

## Live data architecture

There are three possible routes, in order of preference:

1. **On-device WebView scan (primary, credential-free).** `src/lib/adapters/device/*`.
   The app opens marketplace search pages in a hidden WebView and extracts rows.
   - `targets.ts` — eBay target, catalog-derived search terms (`catalogTerms()`), 8-page budget,
     canonical query resolution (`deviceTargetsFor()`).
   - `injectedScript.ts` — detects item permalinks vs search pages, recognises eBay `/itm/`
     links, rejects sold/ended rows, propagates `linkKind`.
   - `convert.ts` — `linkKindOf()`, `linkKind` propagation.
   - `index.ts` — confidence/price gates, per-marketplace reports.
   - `DeviceScanHost.tsx` — WebView orchestration.
2. **Server connectors.** `src/lib/adapters/live/*` — eBay, Etsy, scrape. Requires API keys
   (`/app/connectors`), so it is off by default.
3. **Sample data.** `src/lib/mock.ts` — 272 synthetic listings across 18 marketplaces, used
   when nothing else is available.

Rules the code enforces:

- The server drops a marketplace's sample rows once that marketplace has live rows; the
  client merge in `src/store/useAppStore.ts` applies the same rule (this was a bug — fixed).
- Live listings sort ahead of sample listings.
- Sample listings carry `linkKind: 'search'` and render a **SEARCH LINK** badge; only real
  item permalinks open a specific listing.

## Honesty rules (user-approved)

- ROI / profit are labelled **estimated** everywhere: `PROJECTED ROI (EST.)`, `PROFIT (EST.)`.
- `Comps.source` is `'live' | 'catalog-estimate'`; `ScoredListing.roiIsEstimate` is derived
  from it.
- The fabricated "8 SOLD" / "N recent sales" copy was removed. Catalog comps show
  **CATALOG ESTIMATE** and "est. comp".
- The header shows total opportunities, live count and sample count. The scan status line
  distinguishes live / mixed / sample, and never claims sales data that does not exist.
- Sample ask prices are now generated against the same comps the scorer uses
  (`src/lib/mock.ts`), with a believable spread, so the feed no longer advertises
  four-figure ROI on every listing.

## Expo Go manifest fix

Expo Go probes `/` with no `expo-platform` header and an empty `Accept`. The server used to
return SPA HTML for that probe, so Expo Go silently dropped the project.
`server/manifest.mjs` now treats non-browser root requests as manifest requests.
Committed as `94d0b4b`.

## Expo Go launch fix (Expo Go closed the app instantly)

Symptom: tapping the project in Expo Go returned to the phone Home Screen. The server log
showed the phone fetching `/` with `expo-platform: ios` and
`accept: multipart/mixed,application/expo+json,application/json`, then stopping — no bundle
request. So the manifest was fetched but never accepted.

Three manifest problems were fixed in `server/manifest.mjs`:

1. **`assets` entries were malformed.** Expo's parser (`ExpoUpdatesUpdate.swift`) reads
   `key`, `url` and `fileExtension` from every asset entry and throws when one is missing.
   The custom entries only had `path`/`hash`/`type`, so the whole manifest failed to parse.
   The manifest now ships `assets: []`, exactly like Metro.
2. **`packagerOpts.dev` was `false`.** `Manifest.isDevelopmentMode()` requires `dev: true`
   (and a `developer` block) to treat the project as a dev-server project. With `dev: false`
   Expo Go switches to the signed production-update path and rejects an unsigned manifest.
   The flag is now `true`.
3. **A hard-coded `expoGo.username` was sent.** Expo Go compares that username with the
   account signed in on the phone; a mismatch aborts the launch. Metro never sends a
   username, so the manifest no longer sends one either.

The launch asset URL now points at Metro's canonical bundle endpoint with the same query
parameters Expo Go uses:
`/node_modules/expo-router/entry.bundle?platform=<ios|android>&dev=true&hot=false&lazy=true`.
The server already serves the exported plain-JS bundle there.

## Live eBay connector

`src/lib/adapters/live/ebay.ts` uses the official eBay Browse API
(`https://api.ebay.com/buy/browse/v1/item_summary/search`) with the client
credentials flow. It needs `EBAY_CLIENT_ID` (the App ID) and
`EBAY_CLIENT_SECRET` (the Cert ID) — both free from developer.ebay.com.

Added alongside it:

- **`POST /api/connectors/test`** — exchanges the credentials for a token and
  runs one Browse query, so the user learns immediately whether the keys work.
  Body: `{ marketplace: 'ebay' }`. Credentials can also be passed in
  `body.credentials` to test a pair without saving it.
- **A "Test connection" button** on the Live data connectors screen
  (`app/connectors.tsx`) for eBay and Etsy.
- **Secret masking** (`maskedKeys()` in `src/server/credentials.ts`) — the
  connectors API returns only key names and masked values (`••••••••e990`). It
  previously echoed the stored secret back to the client.
- **`CONNECTOR_TOKEN`** — when set on the server, credential writes require
  `Authorization: Bearer <token>`. The app has an "Admin token" field for it.

The Browse API defaults to `EBAY_US`, but the request now sends
`x-ebay-c-marketplace-id` explicitly so accounts with a different default
marketplace do not fail.

Verified locally: `401` with a placeholder secret, `200` with a valid one, and
the matcher scores realistic eBay titles (Wembanyama Prizm → 0.82, Messi Prizm
→ 0.95, unrelated listings fall below the 0.45 accept threshold and are
dropped).

### Keeping the keys across redeploys

Render's free tier has an **ephemeral disk**, so the credential file the server
writes at runtime is wiped on every deploy. Three layers address this:

1. `scripts/sync-render-env.mjs` (run by the deploy workflow) copies the
   connector secrets from the GitHub Actions secrets into the service's Render
   env vars, which do survive. It needs `RENDER_API_KEY` and `RENDER_SERVICE_ID`
   as GitHub secrets.
2. The server's own `syncKeysToRender()` does the same thing at runtime when
   `RENDER_API_KEY` is set on the service.
3. Fallback: set `EBAY_CLIENT_ID` / `EBAY_CLIENT_SECRET` directly in the
   Render dashboard.

**Important:** Render's `PUT /env-vars` endpoint *replaces* the whole set of
env vars, it does not merge. Both sync paths therefore read the existing
variables first and merge them into the payload — otherwise saving one key
would delete `NODE_VERSION`, `INGEST_TOKEN` and every other variable. Both
paths also refuse to run if the API does not return an existing variable's
value, because a secret that cannot be read back cannot be restored.

### Endpoint hardening

- `POST /api/connectors` and `POST /api/connectors/test` require
  `Authorization: Bearer <CONNECTOR_TOKEN>` when that variable is set.
- `POST /api/ingest` is **refused in production** unless `INGEST_TOKEN` is
  configured, and always requires the bearer token when it is. Previously the
  endpoint was open, so anyone could push invented listings into the live feed.
- Pushed listings are now validated: the marketplace has to be a known one, the
  URL has to parse, and the title has to match a catalog card with a
  confidence of at least 0.45. Anything else is rejected.

## Build / verify / deploy

```bash
bun run typecheck        # tsc --noEmit
bun run build:server     # rebuild server/api/index.mjs  (REQUIRED after src/server changes)
bun run build:all        # full build (web + native + server)
```

Verify locally:

```bash
PORT=4173 node server/index.mjs
curl "http://127.0.0.1:4173/api/scan?q=wemby%20prizm"
```

Screenshots: Playwright is installed under `/tmp/node_modules`; scripts live at
`/tmp/shot.js` (top) and `/tmp/shot2.js` (scrolled).

Deploy: push to `master`; GitHub Actions runs `npm run build:all` and triggers Render.

## Known risks / remaining work

- **Real marketplace extraction can only be validated on-device.** Ask the user to run one
  scan on the phone and report the per-marketplace results. If a source reports
  "no listings", inspect that marketplace's DOM/JSON structure next
  (`src/lib/adapters/device/injectedScript.ts`).
- Render free tier has an ephemeral disk, so `.cardedge-credentials.json` and locally
  ingested listings can vanish on redeploy.
- The native bundle must stay plain JavaScript (`--no-bytecode`) for Expo Go.

## Commit history of note

- `ee57fbe` — card-slab frame + branding.
- `94d0b4b` — Expo Go manifest handshake fix.
- Later commits: alias-aware matcher + visible filters, on-device live scanning,
  estimated-ROI honesty, build-script asset fix, docs.

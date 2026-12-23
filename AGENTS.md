# AGENTS.md

Working rules for this repo (Card Edge). Full context: [`docs/PROJECT_CONTEXT.md`](docs/PROJECT_CONTEXT.md).

## Commands

- Package manager: **bun**.
- `bun run typecheck` — required before finishing any task.
- `bun run build:server` — **required** after editing anything under `src/server/`
  (it regenerates `server/api/index.mjs`, which is committed).
- `bun run build:all` — full build; only when the task needs a deployable artifact.
- Do not run dev servers unless explicitly asked.

## Ground rules

- **Never fabricate market data.** Comps and ROI must be labelled as estimates
  (`roiIsEstimate`, `Comps.source`) until real sold listings exist.
- Live and sample rows must never be mixed for the same marketplace: if a marketplace
  produced live rows, drop its sample rows. This rule must hold on both the server and
  the client.
- Sample rows use marketplace **search** URLs and must carry `linkKind: 'search'` so the
  UI can show a SEARCH LINK badge. Only real item permalinks open a specific listing.
- Query matching goes through the shared matcher in `src/lib/queryMatch.ts`. Do not
  re-implement ad-hoc haystacks in the client or the server.
- Filters are persisted in AsyncStorage, so always expose them in the UI and allow
  clearing them.

## Asset rules

- `scripts/build-native.mjs` publishes hashed web asset names **and** unhashed native
  asset names side by side. Do not delete `dist/assets/assets` or `dist/assets/node_modules`.
  Doing so breaks the slab artwork in the web build (images fall through to SPA HTML).

## Style

- TypeScript everywhere; `useAppStore` for state; React Native built-in styling.
- Icons via `lucide-react-native`.
- No comments unless explicitly requested.

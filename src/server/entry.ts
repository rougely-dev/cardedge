import { MARKETPLACES } from '@/src/constants/marketplaces';
import { isUsablePrice } from '@/src/constants/pricing';
import { CATALOG, COMPS } from '@/src/lib/catalog';
import { identifyCard } from '@/src/lib/ai';
import { MOCK_LISTINGS } from '@/src/lib/mock';
import { scoreListing } from '@/src/lib/roi';
import { buildHaystack, filterByQuery } from '@/src/lib/queryMatch';
import { linkKindOf } from '@/src/lib/marketplaceLinks';
import {
  ebayCredentialsFromEnv,
  EbayCredentials,
  searchEbay,
  testEbayConnection,
} from '@/src/lib/adapters/live/ebay';
import { EtsyCredentials, etsyCredentialsFromEnv, searchEtsy } from '@/src/lib/adapters/live/etsy';
import { ProxyConfig } from '@/src/lib/adapters/live/http';
import { scrapeTarget } from '@/src/lib/adapters/live/scrape';
import { targetFor } from '@/src/lib/adapters/live/targets';
import { resolveKey, saveKeys, maskedKeys } from '@/src/server/credentials';

export { maskedKeys };
import { syncKeysToRender } from '@/src/server/renderSync';
import { localListings, ingest } from '@/src/server/ingest';
import { RawListing } from '@/src/lib/adapters/types';
import { Listing } from '@/src/types';

function matchListing(listing: Listing): Listing {
  const match = identifyCard({
    title: listing.title,
    description: listing.description,
    photoQuality: listing.photoQuality,
    hasFrontPhoto: true,
    hasBackPhoto: false,
  });
  return { ...listing, cardId: match.cardId, identity: match.identity, matchConfidence: match.confidence };
}

function toListing(raw: RawListing): Listing {
  return {
    id: raw.id,
    marketplace: raw.marketplace,
    title: raw.title,
    description: raw.description,
    price: raw.price,
    shipping: raw.shipping,
    url: raw.url,
    seller: raw.seller,
    sellerRating: raw.sellerRating,
    sellerSales: raw.sellerSales,
    condition: raw.condition,
    grading: raw.grading,
    identity: { player: '', year: 0, set: '', cardNumber: '', parallel: 'Base', sport: 'Baseball' },
    cardId: '',
    matchConfidence: 0,
    matchReasons: [],
    listedAt: raw.listedAt,
    imageSeed: 0,
    watchers: raw.watchers,
    location: raw.location,
    photoQuality: raw.photoQuality,
    live: true,
    linkKind: raw.linkKind ?? linkKindOf(raw.url),
  };
}

/**
 * Server-side entry point. Live marketplace connectors run here (they need
 * credentials and server-side network access); marketplaces without a public
 * API fall back to the bundled sample dataset and are flagged as demo rows.
 */

/** Live results are cached so a scan never burns proxy credits twice. */
const LIVE_TTL_MS = Number(process.env.LIVE_CACHE_TTL_MS ?? 15 * 60 * 1000);
const liveCache = new Map<string, { at: number; items: RawListing[] }>();

/** Rotates which proxy-backed marketplaces get refreshed on each scan. */
let rotationOffset = 0;

function cachedLive(key: string): RawListing[] | null {
  const hit = liveCache.get(key);
  if (!hit) return null;
  if (Date.now() - hit.at > LIVE_TTL_MS) {
    liveCache.delete(key);
    return null;
  }
  return hit.items;
}

function storeLive(key: string, items: RawListing[]): RawListing[] {
  liveCache.set(key, { at: Date.now(), items });
  return items;
}

/**
 * Picks search terms that spread evenly across sets, taking the most liquid
 * card from each set first. Without this every scan hits the same few cards,
 * so results collapse onto a single brand.
 */
function spreadAcrossSets(limit: number): string[] {
  const bySet = new Map<string, { player: string; set: string; liquidity: number }[]>();
  for (const c of CATALOG) {
    const group = bySet.get(c.identity.set) ?? [];
    group.push({ player: c.identity.player, set: c.identity.set, liquidity: c.liquidity });
    bySet.set(c.identity.set, group);
  }
  const groups = [...bySet.values()]
    .map((group) => group.sort((a, b) => b.liquidity - a.liquidity))
    .sort((a, b) => b[0].liquidity - a[0].liquidity);

  const terms: string[] = [];
  let round = 0;
  while (terms.length < limit && round < 10) {
    for (const group of groups) {
      if (terms.length >= limit) break;
      const entry = group[round];
      if (entry) terms.push(`${entry.player} ${entry.set}`);
    }
    round += 1;
  }
  return terms;
}

/** eBay credentials from the runtime store first, then the environment. */
export function ebayCredentials(): EbayCredentials | null {
  const clientId = resolveKey('EBAY_CLIENT_ID');
  const clientSecret = resolveKey('EBAY_CLIENT_SECRET');
  if (clientId && clientSecret) return { clientId, clientSecret };
  return ebayCredentialsFromEnv(process.env as Record<string, string | undefined>);
}

/** Etsy credentials from the runtime store first, then the environment. */
export function etsyCredentials(): EtsyCredentials | null {
  const apiKey = resolveKey('ETSY_API_KEY');
  if (apiKey) return { apiKey };
  return etsyCredentialsFromEnv(process.env as Record<string, string | undefined>);
}

export async function scanAll(marketplaceIds: string[], query = '') {
  const allowed = new Set(MARKETPLACES.map((m) => m.id));
  const ids = marketplaceIds.length ? marketplaceIds.filter((id) => allowed.has(id as never)) : [...allowed];

  const started = Date.now();

  const ebayCreds = ebayCredentials();

  const etsyCreds = etsyCredentials();

  const proxy = proxyConfig();

  const listings: Listing[] = [];
  const liveMarketplaces = new Set<string>();
  let upstreamFetches = 0;

  const runLive = async (
    marketplace: string,
    search: (term: string) => Promise<RawListing[]>,
    termLimit = 6
  ): Promise<void> => {
    // Terms are drawn round-robin across sets so a scan covers several
    // product lines instead of repeatedly hitting whichever set happens to
    // sit first in the catalog.
    const terms = query.trim()
      ? [query.trim()]
      : spreadAcrossSets(termLimit);

    const raw: RawListing[] = [];
    for (const term of terms) {
      // Each marketplace+term pair is fetched at most once per cache window.
      const cacheKey = `${marketplace}:${term.toLowerCase()}`;
      const hit = cachedLive(cacheKey);
      if (hit) {
        raw.push(...hit);
        continue;
      }
      try {
        const found = await search(term);
        upstreamFetches += 1;
        storeLive(cacheKey, found);
        raw.push(...found);
      } catch {
        // A failed fetch still consumes a proxy credit, so it is still counted.
        // The empty result is cached too, so a broken source is not retried
        // on every scan (which would burn credits without ever succeeding).
        upstreamFetches += 1;
        storeLive(cacheKey, []);
      }
    }

    const seen = new Set<string>();
    for (const item of raw) {
      if (seen.has(item.id)) continue;
      seen.add(item.id);
      const matched = matchListing(toListing(item));
      if (matched.matchConfidence >= 0.45 && isUsablePrice(matched.price, matched.title, matched.description)) {
        listings.push(matched);
        liveMarketplaces.add(marketplace);
      }
    }
  };

  if (ebayCreds && ids.includes('ebay')) {
    await runLive('ebay', (term) => searchEbay(ebayCreds, term, { limit: 20 }));
  }

  if (etsyCreds && ids.includes('etsy')) {
    await runLive('etsy', (term) => searchEtsy(etsyCreds, term, { limit: 30 }));
  }

  // Consumer marketplaces need a residential proxy to answer cloud servers.
  // Each proxy fetch costs a credit, so a scan only refreshes a rotating slice
  // of the proxy-backed marketplaces; the rest are served from the cache.
  if (proxy.provider !== 'none') {
    const proxyTargets = ids
      .map((id) => targetFor(id))
      .filter((t): t is NonNullable<typeof t> => Boolean(t) && !liveMarketplaces.has(t!.id));

    const budget = Number(process.env.PROXY_SCAN_BUDGET ?? 4);
    const slice = proxyTargets.slice(rotationOffset, rotationOffset + budget);
    if (slice.length < budget && proxyTargets.length) {
      // wrap around so every marketplace eventually gets refreshed
      slice.push(...proxyTargets.slice(0, budget - slice.length));
    }
    rotationOffset = (rotationOffset + budget) % Math.max(proxyTargets.length, 1);

    for (const target of slice) {
      await runLive(target.id, (term) => scrapeTarget(target, term, { limit: 30, proxy }), 1);
    }
  }

  // Listings pushed by the local scanner (runs on the user's own machine, so
  // the marketplaces see a residential IP and allow the request).
  const local = localListings().filter((l) => ids.includes(l.marketplace));
  local.forEach((l) => liveMarketplaces.add(l.marketplace));

  const demoListings = filterByQuery(
    MOCK_LISTINGS.filter((l) => ids.includes(l.marketplace)).filter((l) => !liveMarketplaces.has(l.marketplace)),
    query,
    (l) => buildHaystack(l)
  ).map((l) => matchListing({ ...l, live: false }));

  const all = [...listings, ...local, ...demoListings].map((l) => scoreListing(l));

  return {
    listings: all,
    reports: ids.map((id) => ({
      marketplace: id,
      found: all.filter((l) => l.marketplace === id).length,
      live: liveMarketplaces.has(id),
    })),
    durationMs: Date.now() - started,
    liveSources: [...liveMarketplaces],
    demoSources: ids.filter((id) => !liveMarketplaces.has(id)),
    upstreamFetches,
  };
}

export function connectorStatus() {
  const local = localListings();
  return {
    ebay: Boolean(resolveKey('EBAY_CLIENT_ID') && resolveKey('EBAY_CLIENT_SECRET')),
    etsy: Boolean(resolveKey('ETSY_API_KEY')),
    proxy: proxyConfig().provider !== 'none',
    localScanner: local.length > 0,
    localListings: local.length,
  };
}

export { ingest };

/**
 * Runs a live credential check against the connector that has credentials
 * configured, so the app can tell the user whether a key actually works
 * instead of only showing an empty feed.
 */
export async function testConnector(marketplace: string, override?: Record<string, string | undefined>) {
  if (marketplace === 'ebay') {
    const creds =
      override?.EBAY_CLIENT_ID && override?.EBAY_CLIENT_SECRET
        ? { clientId: override.EBAY_CLIENT_ID.trim(), clientSecret: override.EBAY_CLIENT_SECRET.trim() }
        : ebayCredentials();
    if (!creds) {
      return { ok: false, message: 'No eBay credentials saved yet.', sampleCount: 0 };
    }
    return testEbayConnection(creds);
  }
  if (marketplace === 'etsy') {
    const creds = override?.ETSY_API_KEY
      ? { apiKey: override.ETSY_API_KEY.trim() }
      : etsyCredentials();
    if (!creds) {
      return { ok: false, message: 'No Etsy API key saved yet.', sampleCount: 0 };
    }
    try {
      const listings = await searchEtsy(creds, 'sports trading card', { limit: 5 });
      return {
        ok: true,
        message: `Etsy connected. The API returned ${listings.length} live listing${
          listings.length === 1 ? '' : 's'
        }.`,
        sampleCount: listings.length,
      };
    } catch (error) {
      return {
        ok: false,
        message: `Etsy search failed: ${error instanceof Error ? error.message : 'unknown error'}`,
        sampleCount: 0,
      };
    }
  }
  return { ok: false, message: `Unknown connector: ${marketplace}`, sampleCount: 0 };
}

/**
 * Saves connector keys to the runtime credential store and mirrors them to
 * Render env vars when possible. The returned `saved` map only lists the key
 * names, never the values, so a secret can never travel back to a client.
 */
export async function saveConnectorKeys(input: Record<string, string | undefined>) {
  const saved = saveKeys(input);
  let synced: string[] = [];
  try {
    synced = await syncKeysToRender(saved as Record<string, string>);
  } catch {
    // Render sync is best-effort; the runtime file still works for this instance.
  }
  return { saved: Object.keys(saved), synced, masked: maskedKeys() };
}

/** Proxy settings from the runtime credential store, falling back to env vars. */
export function proxyConfig(): ProxyConfig {
  const novadaKey = resolveKey('NOVADA_API_KEY');
  const novadaProxy = resolveKey('NOVADA_PROXY_URL');
  if (novadaKey && novadaProxy) return { provider: 'novada', apiKey: novadaKey, proxyUrl: novadaProxy };

  const beeKey = resolveKey('SCRAPINGBEE_API_KEY');
  if (beeKey) return { provider: 'scrapingbee', apiKey: beeKey };

  return { provider: 'none' };
}

export function marketplaceCatalogue() {
  return MARKETPLACES.map((m) => ({
    id: m.id,
    name: m.name,
    shortName: m.shortName,
    color: m.color,
    feeRate: m.feeRate,
    feeFlat: m.feeFlat,
    typicalShipping: m.typicalShipping,
    hobbyPlatform: m.hobbyPlatform,
    category: m.category,
    live: false,
  }));
}

export function compCatalogue() {
  return Object.values(COMPS).map((c) => ({
    cardId: c.cardId,
    median: c.median,
    low: c.low,
    high: c.high,
    count: c.count,
    latestSoldAt: c.latestSoldAt,
  }));
}

export function catalogSize() {
  return { cards: CATALOG.length, comps: Object.keys(COMPS).length };
}

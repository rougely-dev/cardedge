import { MARKETPLACES } from '@/src/constants/marketplaces';
import { CATALOG, COMPS } from '@/src/lib/catalog';
import { identifyCard } from '@/src/lib/ai';
import { MOCK_LISTINGS } from '@/src/lib/mock';
import { scoreListing } from '@/src/lib/roi';
import { matchesTokens } from '@/src/lib/normalize';
import { ebayCredentialsFromEnv, searchEbay } from '@/src/lib/adapters/live/ebay';
import { etsyCredentialsFromEnv, searchEtsy } from '@/src/lib/adapters/live/etsy';
import { ProxyConfig } from '@/src/lib/adapters/live/http';
import { scrapeTarget } from '@/src/lib/adapters/live/scrape';
import { targetFor } from '@/src/lib/adapters/live/targets';
import { resolveKey, saveKeys } from '@/src/server/credentials';
import { syncKeysToRender } from '@/src/server/renderSync';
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
  };
}

/**
 * Server-side entry point. Live marketplace connectors run here (they need
 * credentials and server-side network access); marketplaces without a public
 * API fall back to the bundled sample dataset and are flagged as demo rows.
 */
export async function scanAll(marketplaceIds: string[], query = '') {
  const allowed = new Set(MARKETPLACES.map((m) => m.id));
  const ids = marketplaceIds.length ? marketplaceIds.filter((id) => allowed.has(id as never)) : [...allowed];

  const started = Date.now();
  const env = process.env as Record<string, string | undefined>;

  const ebayId = resolveKey('EBAY_CLIENT_ID');
  const ebaySecret = resolveKey('EBAY_CLIENT_SECRET');
  const ebayCreds =
    ebayId && ebaySecret
      ? { clientId: ebayId, clientSecret: ebaySecret }
      : ebayCredentialsFromEnv(env);

  const etsyKey = resolveKey('ETSY_API_KEY');
  const etsyCreds = etsyKey ? { apiKey: etsyKey } : etsyCredentialsFromEnv(env);

  const proxy = proxyConfig();

  const listings: Listing[] = [];
  const liveMarketplaces = new Set<string>();

  const runLive = async (
    marketplace: string,
    search: (term: string) => Promise<RawListing[]>
  ): Promise<void> => {
    const terms = query.trim()
      ? [query.trim()]
      : CATALOG.slice(0, 6).map((c) => `${c.identity.player} ${c.identity.set} #${c.identity.cardNumber}`);
    const raw: RawListing[] = [];
    for (const term of terms) {
      try {
        raw.push(...(await search(term)));
      } catch {
        // Individual search failures are skipped; other terms still return.
      }
    }
    const seen = new Set<string>();
    for (const item of raw) {
      if (seen.has(item.id)) continue;
      seen.add(item.id);
      const matched = matchListing(toListing(item));
      if (matched.matchConfidence >= 0.45) {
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
  if (proxy.provider !== 'none') {
    for (const id of ids) {
      const target = targetFor(id);
      if (!target || liveMarketplaces.has(id)) continue;
      await runLive(id, (term) => scrapeTarget(target, term, { limit: 30, proxy }));
    }
  }

  const demoListings = MOCK_LISTINGS.filter((l) => ids.includes(l.marketplace))
    .filter((l) => !liveMarketplaces.has(l.marketplace))
    .filter((l) =>
      matchesTokens(
        `${l.title} ${l.identity.player} ${l.identity.set} ${l.identity.cardNumber} ${l.identity.parallel}`,
        query
      )
    )
    .map((l) => matchListing({ ...l, live: false }));

  const all = [...listings, ...demoListings].map((l) => scoreListing(l));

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
  };
}

export function connectorStatus() {
  return {
    ebay: Boolean(resolveKey('EBAY_CLIENT_ID') && resolveKey('EBAY_CLIENT_SECRET')),
    etsy: Boolean(resolveKey('ETSY_API_KEY')),
    proxy: proxyConfig().provider !== 'none',
  };
}

/** Saves connector keys to the runtime credential store and mirrors them to Render env vars when possible. */
export async function saveConnectorKeys(input: Record<string, string | undefined>) {
  const saved = saveKeys(input);
  let synced: string[] = [];
  try {
    synced = await syncKeysToRender(saved as Record<string, string>);
  } catch {
    // Render sync is best-effort; the runtime file still works for this instance.
  }
  return { saved, synced };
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

import { MARKETPLACES } from '@/src/constants/marketplaces';
import { CATALOG, COMPS } from '@/src/lib/catalog';
import { identifyCard } from '@/src/lib/ai';
import { MOCK_LISTINGS } from '@/src/lib/mock';
import { scoreListing } from '@/src/lib/roi';
import { matchesTokens } from '@/src/lib/normalize';

/**
 * Server-side entry point. The deployed API uses exactly the same adapter
 * contract as the client, so a live marketplace connector can be dropped in
 * here (and in src/lib/adapters) without touching the UI.
 */
export async function scanAll(marketplaceIds: string[], query = '') {
  const allowed = new Set(MARKETPLACES.map((m) => m.id));
  const ids = marketplaceIds.length ? marketplaceIds.filter((id) => allowed.has(id as never)) : [...allowed];

  const started = Date.now();
  const listings = MOCK_LISTINGS.filter((l) => ids.includes(l.marketplace))
    .filter((l) =>
      matchesTokens(
        `${l.title} ${l.identity.player} ${l.identity.set} ${l.identity.cardNumber} ${l.identity.parallel}`,
        query
      )
    )
    .map((l) => {
      const match = identifyCard({
        title: l.title,
        description: l.description,
        photoQuality: l.photoQuality,
        hasFrontPhoto: true,
        hasBackPhoto: false,
      });
      return scoreListing({ ...l, cardId: match.cardId, identity: match.identity, matchConfidence: match.confidence });
    });

  return {
    listings,
    reports: ids.map((id) => ({ marketplace: id, found: listings.filter((l) => l.marketplace === id).length })),
    durationMs: Date.now() - started,
  };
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

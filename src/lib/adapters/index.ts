import { MARKETPLACES } from '@/src/constants/marketplaces';
import { identifyCard } from '@/src/lib/ai';
import { MockMarketplaceAdapter } from '@/src/lib/adapters/mockAdapter';
import { ListingQuery, MarketplaceAdapter, RawListing } from '@/src/lib/adapters/types';
import { CardIdentity, Listing, MarketplaceId } from '@/src/types';

/**
 * Registry of marketplace connectors. Adding a new source is a two-liner:
 * implement MarketplaceAdapter, drop it here, and it is scannable everywhere.
 */
export const ADAPTERS: Record<MarketplaceId, MarketplaceAdapter> = MARKETPLACES.reduce(
  (acc, m) => {
    acc[m.id] = new MockMarketplaceAdapter(m.id, `${m.name} connector`);
    return acc;
  },
  {} as Record<MarketplaceId, MarketplaceAdapter>
);

export interface ScanReport {
  marketplace: MarketplaceId;
  found: number;
  durationMs: number;
  error?: string;
}

/**
 * Scans every enabled marketplace in parallel, runs each listing through the
 * AI identification layer and returns normalised, matched listings.
 */
export async function scanAll(
  marketplaces: MarketplaceId[],
  query: ListingQuery = {},
  onProgress?: (report: ScanReport) => void
): Promise<{ listings: Listing[]; reports: ScanReport[] }> {
  const results = await Promise.all(
    marketplaces.map(async (id) => {
      const started = Date.now();
      try {
        const adapter = ADAPTERS[id];
        const raw = await adapter.search(query);
        const listings = raw
          .map((r) => {
            const match = identifyCard({
              title: r.title,
              description: r.description,
              photoQuality: r.photoQuality,
              hasFrontPhoto: r.hasFrontPhoto,
              hasBackPhoto: r.hasBackPhoto,
            });
            return adapter.normalize(r, match.identity, match.cardId, {
              confidence: match.confidence,
              reasons: match.reasons,
            });
          })
          .filter((l) => l.matchConfidence >= 0.45);
        const report: ScanReport = { marketplace: id, found: listings.length, durationMs: Date.now() - started };
        onProgress?.(report);
        return { listings, report };
      } catch (error) {
        const report: ScanReport = {
          marketplace: id,
          found: 0,
          durationMs: Date.now() - started,
          error: error instanceof Error ? error.message : 'Unknown error',
        };
        onProgress?.(report);
        return { listings: [] as Listing[], report };
      }
    })
  );

  return {
    listings: results.flatMap((r) => r.listings),
    reports: results.map((r) => r.report),
  };
}

export type { ListingQuery, MarketplaceAdapter, RawListing };
export type { CardIdentity };

import { ADAPTERS } from '@/src/lib/adapters';
import { identifyCard } from '@/src/lib/ai';
import { Listing, MarketplaceId } from '@/src/types';

export interface ScanResponse {
  listings: Listing[];
  reports: { marketplace: MarketplaceId; found: number; durationMs?: number; error?: string }[];
  scannedAt: string;
  source: 'api' | 'bundled';
}

const TIMEOUT_MS = 8000;

/**
 * Prefers the deployed server API (which can run live marketplace connectors)
 * and transparently falls back to the bundled connectors when the API is not
 * reachable — e.g. in the Expo dev client or a static export.
 */
export async function fetchScan(
  marketplaces: MarketplaceId[],
  query = '',
  signal?: AbortSignal
): Promise<ScanResponse> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  signal?.addEventListener('abort', () => controller.abort());

  try {
    const params = new URLSearchParams();
    if (marketplaces.length) params.set('marketplaces', marketplaces.join(','));
    if (query.trim()) params.set('q', query.trim());
    const res = await fetch(`/api/scan?${params.toString()}`, { signal: controller.signal });
    if (!res.ok) throw new Error(`API responded ${res.status}`);
    const data = await res.json();
    return { ...data, source: 'api' };
  } catch {
    return bundledScan(marketplaces, query);
  } finally {
    clearTimeout(timer);
  }
}

export async function bundledScan(marketplaces: MarketplaceId[], query = ''): Promise<ScanResponse> {
  const collected: Listing[] = [];

  for (const id of marketplaces) {
    const adapter = ADAPTERS[id];
    if (!adapter) continue;
    try {
      const raw = await adapter.search({ text: query || undefined });
      raw.forEach((r) => {
        const match = identifyCard({
          title: r.title,
          description: r.description,
          photoQuality: r.photoQuality,
          hasFrontPhoto: r.hasFrontPhoto,
          hasBackPhoto: r.hasBackPhoto,
        });
        if (match.confidence < 0.45) return;
        collected.push(
          adapter.normalize(r, match.identity, match.cardId, {
            confidence: match.confidence,
            reasons: match.reasons,
          })
        );
      });
    } catch {
      // A failing connector must never break the whole scan.
    }
  }

  return {
    listings: collected,
    reports: marketplaces.map((marketplace) => ({
      marketplace,
      found: collected.filter((l) => l.marketplace === marketplace).length,
    })),
    scannedAt: new Date().toISOString(),
    source: 'bundled',
  };
}

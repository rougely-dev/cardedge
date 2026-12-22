import { apiUrl } from '@/src/lib/apiOrigin';
import { ADAPTERS } from '@/src/lib/adapters';
import { identifyCard } from '@/src/lib/ai';
import { Listing, MarketplaceId } from '@/src/types';

export type ScanSource = 'live' | 'mixed' | 'demo' | 'bundled';

export interface ScanResponse {
  listings: Listing[];
  reports: { marketplace: MarketplaceId; found: number; durationMs?: number; error?: string; live?: boolean }[];
  scannedAt: string;
  source: ScanSource;
  liveSources: string[];
  demoSources: string[];
  /** Number of upstream marketplace requests made (proxy credits consumed). */
  upstreamFetches: number;
}

const TIMEOUT_MS = 12000;

/**
 * Prefers the deployed server API (which runs live marketplace connectors with
 * server-side credentials) and transparently falls back to the bundled sample
 * dataset when the API is unreachable — e.g. in the Expo dev client.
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
    const query_ = new URLSearchParams();
    if (marketplaces.length) query_.set('marketplaces', marketplaces.join(','));
    if (query.trim()) query_.set('q', query.trim());
    const qs = query_.toString();
    // The native build has no origin of its own, so the API must be addressed
    // by its full URL — a relative fetch throws and silently drops us back to
    // the sample dataset.
    const res = await fetch(`${apiUrl('/api/scan')}${qs ? `?${qs}` : ''}`, {
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`API responded ${res.status}`);
    const data = await res.json();
    const liveSources: string[] = data.liveSources ?? [];
    const demoSources: string[] = data.demoSources ?? [];
    const source: ScanSource = liveSources.length
      ? demoSources.length
        ? 'mixed'
        : 'live'
      : 'demo';
    return { ...data, source, liveSources, demoSources, upstreamFetches: data.upstreamFetches ?? 0 };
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
    liveSources: [],
    demoSources: marketplaces,
    upstreamFetches: 0,
  };
}

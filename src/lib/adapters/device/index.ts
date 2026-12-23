import { identifyCard } from '@/src/lib/ai';
import { toRawListings } from '@/src/lib/adapters/device/convert';
import { deviceScanSupported, runDeviceScan } from '@/src/lib/adapters/device/registry';
import { deviceTargetsFor, DEVICE_MARKETPLACES } from '@/src/lib/adapters/device/targets';
import { DeviceScanResult } from '@/src/lib/adapters/device/types';
import { isUsablePrice } from '@/src/constants/pricing';
import { Listing, MarketplaceId } from '@/src/types';

export interface DeviceScanOutcome {
  listings: Listing[];
  reports: { marketplace: MarketplaceId; found: number; durationMs: number; error?: string }[];
  liveSources: MarketplaceId[];
  /** Marketplace requests made from the phone — none of them cost money. */
  upstreamFetches: number;
}

/**
 * Runs the peer-to-peer marketplaces from the phone itself.
 *
 * The marketplaces block datacenter IPs, but they allow a phone on a home
 * connection, so the scan happens inside the app's WebView and the results are
 * real listings captured on the device.
 */
export async function scanDeviceMarkets(
  marketplaces: MarketplaceId[],
  query: string,
  onProgress?: (marketplace: MarketplaceId) => void
): Promise<DeviceScanOutcome> {
  const empty: DeviceScanOutcome = {
    listings: [],
    reports: [],
    liveSources: [],
    upstreamFetches: 0,
  };

  if (!deviceScanSupported()) return empty;

  const wanted = marketplaces.filter((id) => DEVICE_MARKETPLACES.includes(id));
  const targets = deviceTargetsFor(wanted, query);
  if (!targets.length) return empty;

  let results: DeviceScanResult[] = [];
  try {
    results = await runDeviceScan(targets, (target) => onProgress?.(target.id));
  } catch {
    return empty;
  }

  const listings: Listing[] = [];
  const liveSources = new Set<MarketplaceId>();

  for (const result of results) {
    const raw = toRawListings(result.report.marketplace, result.items, result.report.pageUrl ?? '');
    for (const item of raw) {
      const match = identifyCard({
        title: item.title,
        description: item.description,
        photoQuality: item.photoQuality,
        hasFrontPhoto: item.hasFrontPhoto,
        hasBackPhoto: item.hasBackPhoto,
      });
      if (match.confidence < 0.45) continue;
      // A placeholder price ("$1, make an offer") is not a real asking price,
      // so it is dropped instead of showing up as a fake bargain.
      if (!isUsablePrice(item.price, item.title, item.description)) continue;

      listings.push({
        id: item.id,
        marketplace: item.marketplace,
        title: item.title,
        description: item.description,
        price: item.price,
        shipping: item.shipping,
        url: item.url,
        seller: item.seller,
        sellerRating: item.sellerRating,
        sellerSales: item.sellerSales,
        condition: item.condition,
        grading: item.grading,
        identity: match.identity,
        cardId: match.cardId,
        matchConfidence: match.confidence,
        matchReasons: match.reasons,
        listedAt: item.listedAt,
        imageSeed: 0,
        watchers: item.watchers,
        location: item.location,
        photoQuality: item.photoQuality,
        live: true,
        linkKind: item.linkKind,
      });
      liveSources.add(item.marketplace);
    }
  }

  // One report per marketplace, not per page: several pages are opened for
  // the same source, and the user only cares whether the source worked.
  const reportByMarketplace = new Map<
    MarketplaceId,
    { found: number; durationMs: number; error?: string }
  >();
  for (const result of results) {
    const id = result.report.marketplace;
    const found = listings.filter((l) => l.marketplace === id).length;
    const existing = reportByMarketplace.get(id);
    if (existing) {
      existing.found = Math.max(existing.found, found);
      existing.durationMs += result.report.durationMs;
      if (!existing.error && result.report.error) existing.error = result.report.error;
    } else {
      reportByMarketplace.set(id, {
        found,
        durationMs: result.report.durationMs,
        error: result.report.error,
      });
    }
  }

  return {
    listings,
    reports: [...reportByMarketplace.entries()].map(([marketplace, report]) => ({
      marketplace,
      ...report,
    })),
    liveSources: [...liveSources],
    upstreamFetches: results.length,
  };
}

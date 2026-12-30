import { Listing, MarketplaceId } from '@/src/types';
import { scoreListing } from '@/src/lib/roi';
import { identifyCard } from '@/src/lib/ai';
import { isUsablePrice } from '@/src/constants/pricing';
import { MARKETPLACES } from '@/src/constants/marketplaces';

/**
 * Ingest for the local scanner.
 *
 * The local scanner runs on the user's own machine, so it has a residential IP
 * that the marketplaces allow. It pushes the raw listings here and they are
 * scored, matched and merged into the live feed.
 */

export interface IngestPayload {
  listings: {
    marketplace: string;
    title: string;
    description?: string;
    price: number;
    shipping?: number;
    url: string;
    seller?: string;
    condition?: 'raw' | 'graded';
    grading?: { grader: string; grade?: number; sub?: string };
    listedAt?: string;
    location?: string;
  }[];
  reports?: { marketplace: string; status?: number; found?: number }[];
}

const MAX_LISTINGS = 400;
const MAX_AGE_MS = 6 * 60 * 60 * 1000;

/** Only listings that match a known card well enough are worth showing. */
const MIN_MATCH_CONFIDENCE = 0.45;

/** The marketplaces a pushed listing may claim to come from. */
const ALLOWED_MARKETPLACES = new Set<string>(MARKETPLACES.map((m) => m.id));

/** Listings pushed by the local scanner, newest first. */
let ingested: { at: number; listings: Listing[] } = { at: 0, listings: [] };

function toListing(item: IngestPayload['listings'][number]): Listing | null {
  if (!item.title || !item.price || !item.url) return null;
  if (!ALLOWED_MARKETPLACES.has(item.marketplace)) return null;
  try {
    // A listing link has to point at the marketplace it claims to come from.
    const url = new URL(item.url);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
  } catch {
    return null;
  }

  const match = identifyCard({
    title: item.title,
    description: item.description ?? item.title,
    photoQuality: 'phone',
    hasFrontPhoto: true,
    hasBackPhoto: false,
  });
  if (match.confidence < MIN_MATCH_CONFIDENCE) return null;

  return {
    id: `local_${item.marketplace}_${Buffer.from(item.url).toString('base64url').slice(0, 24)}`,
    marketplace: item.marketplace as MarketplaceId,
    title: item.title,
    description: item.description ?? item.title,
    price: item.price,
    shipping: item.shipping ?? 0,
    url: item.url,
    seller: item.seller ?? 'Seller',
    sellerRating: 0,
    sellerSales: 0,
    condition: item.condition ?? 'raw',
    grading: (item.grading ?? { grader: 'Raw' }) as Listing['grading'],
    identity: match.identity,
    cardId: match.cardId,
    matchConfidence: match.confidence,
    matchReasons: match.reasons,
    listedAt: item.listedAt ?? new Date().toISOString(),
    imageSeed: 0,
    watchers: 0,
    location: item.location ?? '',
    photoQuality: 'phone',
    live: true,
  };
}

export function ingest(payload: IngestPayload): { accepted: number; rejected: number } {
  let accepted = 0;
  let rejected = 0;
  const listings: Listing[] = [];

  for (const item of (payload.listings ?? []).slice(0, MAX_LISTINGS)) {
    const listing = toListing(item);
    if (!listing) {
      rejected += 1;
      continue;
    }
    // A placeholder price ("$1, make an offer") is not a comparable asking
    // price, so it is dropped instead of showing up as a fake bargain.
    if (!isUsablePrice(listing.price, listing.title, listing.description)) {
      rejected += 1;
      continue;
    }
    // Ignore anything that looks stale — the scanner runs on demand.
    if (Date.now() - new Date(listing.listedAt).getTime() > MAX_AGE_MS) {
      rejected += 1;
      continue;
    }
    listings.push(listing);
    accepted += 1;
  }

  ingested = { at: Date.now(), listings: listings.map(scoreListing) };
  return { accepted, rejected };
}

/** Recent locally-scanned listings, if any. */
export function localListings(): Listing[] {
  if (!ingested.listings.length) return [];
  if (Date.now() - ingested.at > MAX_AGE_MS) return [];
  return ingested.listings;
}

export function localScanMeta(): { at: number; count: number } {
  return { at: ingested.at, count: ingested.listings.length };
}

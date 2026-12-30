import { Comps, Grading, Listing, MarketplaceId, CardIdentity } from '@/src/types';

export interface ListingQuery {
  /** Free text: player, year, set, card number, parallel. */
  text?: string;
  sports?: string[];
  minPrice?: number;
  maxPrice?: number;
  condition?: 'raw' | 'graded';
  limit?: number;
}

export interface RawListing {
  id: string;
  marketplace: MarketplaceId;
  title: string;
  description: string;
  price: number;
  shipping: number;
  url: string;
  seller: string;
  sellerRating: number;
  sellerSales: number;
  condition: 'raw' | 'graded';
  grading: Grading;
  photoQuality: 'phone' | 'scanned' | 'stock';
  hasFrontPhoto: boolean;
  hasBackPhoto: boolean;
  listedAt: string;
  watchers: number;
  location: string;
  /**
   * 'item' when the URL points at the individual listing, 'search' when the
   * marketplace only exposed a search results page.
   */
  linkKind?: 'item' | 'search';
}

/**
 * Every marketplace is plugged in through this contract. The mock adapter below
 * simulates the exact shape a live scraper/API client would return, so swapping
 * in a real eBay/COMC/Whatnot client only means implementing this interface.
 */
export interface MarketplaceAdapter {
  id: MarketplaceId;
  /** Human readable name of the data source (API, scraper, feed). */
  sourceName: string;
  /** False when the marketplace requires credentials or has no open search. */
  live: boolean;
  search(query: ListingQuery): Promise<RawListing[]>;
  /** Recent sold comps for a specific card identity. */
  comps(identity: CardIdentity): Promise<Comps>;
  /** Map a raw listing onto a normalised listing (matching happens upstream). */
  normalize(
    raw: RawListing,
    identity: CardIdentity,
    cardId: string,
    match: { confidence: number; reasons: string[] }
  ): Listing;
}

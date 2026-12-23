import { CATALOG, COMPS, compKey } from '@/src/lib/catalog';
import { MOCK_LISTINGS } from '@/src/lib/mock';
import { Comps, Grading, Listing, MarketplaceId, CardIdentity } from '@/src/types';
import { ListingQuery, MarketplaceAdapter, RawListing } from '@/src/lib/adapters/types';
import { buildHaystack, filterByQuery } from '@/src/lib/queryMatch';
import { isUsablePrice } from '@/src/constants/pricing';

/**
 * Simulated marketplace client. It returns the same payload shape a real
 * scraper or marketplace API would return, including the noisy fields
 * (messy titles, shipping quirks, seller stats) that the matching layer
 * has to clean up.
 */
export class MockMarketplaceAdapter implements MarketplaceAdapter {
  id: MarketplaceId;
  sourceName: string;
  live = false;

  constructor(id: MarketplaceId, sourceName: string) {
    this.id = id;
    this.sourceName = sourceName;
  }

  async search(query: ListingQuery): Promise<RawListing[]> {
    const limit = query.limit ?? 60;
    const candidates = MOCK_LISTINGS.filter((l) => l.marketplace === this.id).filter((l) => {
      if (query.minPrice !== undefined && l.price < query.minPrice) return false;
      if (query.maxPrice !== undefined && l.price > query.maxPrice) return false;
      if (query.condition && l.condition !== query.condition) return false;
      if (!isUsablePrice(l.price, l.title, l.description)) return false;
      return true;
    });

    // The search text is matched against the rich haystack (nicknames, year,
    // grade, card number) and relaxed when a strict match would leave the
    // feed empty — a two-word query used to collapse the whole list.
    const matched = query.text
      ? filterByQuery(candidates, query.text, (l) => buildHaystack(l))
      : candidates;

    return matched
      .slice(0, limit)
      .map((l) => ({
        id: l.id,
        marketplace: l.marketplace,
        title: l.title,
        description: l.description,
        price: l.price,
        shipping: l.shipping,
        url: l.url,
        seller: l.seller,
        sellerRating: l.sellerRating,
        sellerSales: l.sellerSales,
        condition: l.condition,
        grading: l.grading,
        photoQuality: l.photoQuality,
        hasFrontPhoto: true,
        hasBackPhoto: false,
        listedAt: l.listedAt,
        watchers: l.watchers,
        location: l.location,
      }));
  }

  async comps(identity: { player: string; year: number; set: string; cardNumber: string }): Promise<Comps> {
    const card = CATALOG.find(
      (c) =>
        c.identity.player === identity.player &&
        c.identity.year === identity.year &&
        c.identity.set === identity.set &&
        c.identity.cardNumber === identity.cardNumber
    );
    if (!card) throw new Error('Unknown card');
    return COMPS[compKey(card.id, 'Raw')];
  }

  normalize(
    raw: RawListing,
    identity: CardIdentity,
    cardId: string,
    match: { confidence: number; reasons: string[] }
  ): Listing {
    return {
      id: raw.id,
      marketplace: this.id,
      title: raw.title,
      description: raw.description,
      price: raw.price,
      shipping: raw.shipping,
      url: raw.url,
      seller: raw.seller,
      sellerRating: raw.sellerRating,
      sellerSales: raw.sellerSales,
      condition: raw.condition,
      grading: raw.grading as Grading,
      identity,
      cardId,
      matchConfidence: match.confidence,
      matchReasons: match.reasons,
      listedAt: raw.listedAt,
      imageSeed: 0,
      watchers: raw.watchers,
      location: raw.location,
      photoQuality: raw.photoQuality,
      live: false,
    };
  }
}

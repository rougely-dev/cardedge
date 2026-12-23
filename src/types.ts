export type Sport =
  | 'Baseball'
  | 'Basketball'
  | 'Football'
  | 'Hockey'
  | 'Soccer'
  | 'MMA'
  | 'Racing'
  | 'Wrestling';

export type CardCondition = 'raw' | 'graded';

export type Grader = 'PSA' | 'BGS' | 'CGC' | 'SGC' | 'Raw';

export interface Grading {
  grader: Grader;
  grade?: number;
  sub?: string;
}

export interface CardIdentity {
  player: string;
  year: number;
  set: string;
  cardNumber: string;
  parallel: string;
  sport: Sport;
}

export interface Comps {
  cardId: string;
  median: number;
  low: number;
  high: number;
  count: number;
  soldCount90d: number;
  latestSoldAt: string;
  currency: 'USD';
  /**
   * 'live' when the numbers come from real sold listings, 'catalog-estimate'
   * when they are the built-in reference estimates. The UI labels the
   * difference so an estimate is never presented as a fact.
   */
  source?: 'live' | 'catalog-estimate';
}

export type MarketplaceId =
  | 'ebay'
  | 'mercari'
  | 'depop'
  | 'facebook-marketplace'
  | 'whatnot'
  | 'poshmark'
  | 'offerup'
  | 'craigslist'
  | 'vinted'
  | 'facebook-groups'
  | 'myslabs'
  | 'comc'
  | 'cardmarket'
  | 'tcgplayer'
  | 'goldin'
  | 'fanatics-collect'
  | 'etsy'
  | 'amazon';

export interface Marketplace {
  id: MarketplaceId;
  name: string;
  shortName: string;
  color: string;
  /** Seller-side fee applied to the eventual sale price. */
  feeRate: number;
  feeFlat: number;
  /** Typical outbound shipping charged by sellers on this platform. */
  typicalShipping: number;
  /** Platforms where hobby-grade comps are the norm vs. casual P2P marketplaces. */
  hobbyPlatform: boolean;
  category: 'Hobby' | 'Peer-to-peer' | 'Social';
  supportsFreeSearch: boolean;
}

export interface Listing {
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
  condition: CardCondition;
  grading: Grading;
  identity: CardIdentity;
  cardId: string;
  matchConfidence: number;
  matchReasons: string[];
  listedAt: string;
  imageSeed: number;
  watchers: number;
  location: string;
  photoQuality: 'phone' | 'scanned' | 'stock';
  /** True when the listing came from a live marketplace API rather than the bundled sample dataset. */
  live: boolean;
  /**
   * 'item' when the URL points at the individual listing, 'search' when the
   * marketplace only exposed a search results page.
   */
  linkKind?: 'item' | 'search';
}

export interface ScoredListing extends Listing {
  comps: Comps;
  expectedSale: number;
  fees: number;
  shippingCost: number;
  netProceeds: number;
  roiPct: number;
  profit: number;
  breakEvenPrice: number;
  score: number;
  /** True when the ROI/profit are built from catalog estimates, not real sold comps. */
  roiIsEstimate: boolean;
}

export interface SavedSearch {
  id: string;
  query: string;
  minRoi: number;
  marketplaces: MarketplaceId[];
  createdAt: string;
  matches: number;
}

export interface Alert {
  id: string;
  title: string;
  cardId?: string;
  query: string;
  minRoi: number;
  channel: 'push' | 'email';
  enabled: boolean;
  triggeredCount: number;
  createdAt: string;
}

export type SortMode = 'roi' | 'profit' | 'confidence' | 'price' | 'newest';

import { MarketplaceId } from '@/src/types';

export interface CardSearchTerms {
  player: string;
  year: number | string;
  set: string;
  cardNumber: string;
  parallel?: string;
}

/**
 * The search phrase that identifies the exact card. Every marketplace link is
 * built from this, so tapping a card always lands on results for that card
 * and not on a generic player page.
 */
function phrase(t: CardSearchTerms, extra?: string): string {
  const parts = [t.player, t.year, t.set, `#${t.cardNumber}`];
  if (t.parallel && t.parallel !== 'Base') parts.push(t.parallel);
  if (extra) parts.push(extra);
  return parts.filter(Boolean).join(' ');
}

/** Real, working search URLs so every listing links to live results. */
const SEARCH_BUILDERS: Record<MarketplaceId, (t: CardSearchTerms) => string> = {
  ebay: (t) => `https://www.ebay.com/sch/i.html?_nkw=${encodeURIComponent(phrase(t))}`,
  mercari: (t) => `https://www.mercari.com/search?keyword=${encodeURIComponent(phrase(t))}`,
  depop: (t) => `https://www.depop.com/search/?q=${encodeURIComponent(phrase(t, 'card'))}`,
  'facebook-marketplace': (t) =>
    `https://www.facebook.com/marketplace/search/?query=${encodeURIComponent(phrase(t))}`,
  whatnot: (t) => `https://www.whatnot.com/search?query=${encodeURIComponent(phrase(t))}`,
  poshmark: (t) => `https://www.poshmark.com/search?q=${encodeURIComponent(phrase(t))}`,
  offerup: (t) => `https://www.offerup.com/search?q=${encodeURIComponent(phrase(t))}`,
  craigslist: (t) =>
    `https://www.craigslist.org/search/sss?query=${encodeURIComponent(phrase(t))}&sort=date`,
  vinted: (t) => `https://www.vinted.com/catalog?search_text=${encodeURIComponent(phrase(t, 'card'))}`,
  'facebook-groups': (t) =>
    `https://www.facebook.com/search/groups/?q=${encodeURIComponent(phrase(t))}`,
  myslabs: (t) => `https://www.myslabs.com/search?q=${encodeURIComponent(phrase(t))}`,
  comc: (t) => `https://www.comc.com/search?q=${encodeURIComponent(phrase(t))}`,
  cardmarket: (t) =>
    `https://www.cardmarket.com/en/Search/Result?searchText=${encodeURIComponent(phrase(t))}`,
  tcgplayer: (t) =>
    `https://www.tcgplayer.com/search?q=${encodeURIComponent(phrase(t))}&productType=Cards`,
  goldin: (t) => `https://www.goldin.com/auctions/search?q=${encodeURIComponent(phrase(t))}`,
  'fanatics-collect': (t) =>
    `https://www.fanaticscollect.com/en/search?q=${encodeURIComponent(phrase(t))}`,
  etsy: (t) => `https://www.etsy.com/search?q=${encodeURIComponent(phrase(t, 'card'))}`,
  amazon: (t) => `https://www.amazon.com/s?k=${encodeURIComponent(phrase(t))}`,
};

export function marketplaceSearchUrl(marketplace: MarketplaceId, terms: CardSearchTerms): string {
  const build = SEARCH_BUILDERS[marketplace];
  if (!build) return `https://www.google.com/search?q=${encodeURIComponent(phrase(terms))}`;
  return build(terms);
}

/**
 * True when the URL points at one specific listing rather than at a search
 * results page. Only an item link is a real link to the thing being bought, so
 * everything else has to be shown as a search link.
 */
export function linkKindOf(url: string): 'item' | 'search' {
  if (!url) return 'search';
  if (/ebay\.com\/itm/i.test(url)) return 'item';
  if (/\/(item|items|listing|listings|product|products|itm|pm|auction)\//i.test(url)) {
    return 'item';
  }
  return 'search';
}

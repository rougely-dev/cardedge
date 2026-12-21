import { MarketplaceId } from '@/src/types';

export interface CardSearchTerms {
  player: string;
  year: number | string;
  set: string;
  cardNumber: string;
  parallel?: string;
}

/** Real, working search URLs so every listing links to live results. */
const SEARCH_BUILDERS: Record<MarketplaceId, (t: CardSearchTerms) => string> = {
  ebay: (t) => `https://www.ebay.com/sch/i.html?_nkw=${encodeURIComponent(`${t.player} ${t.year} ${t.set} #${t.cardNumber}`)}`,
  mercari: (t) => `https://www.mercari.com/search?keyword=${encodeURIComponent(`${t.player} ${t.set}`)}`,
  depop: (t) => `https://www.depop.com/search/?q=${encodeURIComponent(`${t.player} card`)}`,
  'facebook-marketplace': (t) =>
    `https://www.facebook.com/marketplace/search/?query=${encodeURIComponent(`${t.player} ${t.set}`)}`,
  whatnot: (t) => `https://www.whatnot.com/search?query=${encodeURIComponent(`${t.player} ${t.set}`)}`,
  poshmark: (t) => `https://www.poshmark.com/search?q=${encodeURIComponent(`${t.player} ${t.set}`)}`,
  offerup: (t) => `https://www.offerup.com/search?q=${encodeURIComponent(`${t.player} ${t.set}`)}`,
  craigslist: (t) =>
    `https://www.craigslist.org/search/sss?query=${encodeURIComponent(`${t.player} ${t.set}`)}&sort=date`,
  vinted: (t) => `https://www.vinted.com/catalog?search_text=${encodeURIComponent(`${t.player} card`)}`,
  'facebook-groups': (t) =>
    `https://www.facebook.com/search/groups/?q=${encodeURIComponent(`${t.player} ${t.set}`)}`,
  myslabs: (t) => `https://www.myslabs.com/search?q=${encodeURIComponent(`${t.player} ${t.set}`)}`,
  comc: (t) => `https://www.comc.com/search?q=${encodeURIComponent(`${t.player} ${t.set}`)}`,
  cardmarket: (t) =>
    `https://www.cardmarket.com/en/Search/Result?searchText=${encodeURIComponent(`${t.player} ${t.set}`)}`,
  tcgplayer: (t) =>
    `https://www.tcgplayer.com/search?q=${encodeURIComponent(`${t.player} ${t.set}`)}&productType=Cards`,
  goldin: (t) => `https://www.goldin.com/auctions/search?q=${encodeURIComponent(`${t.player} ${t.set}`)}`,
  'fanatics-collect': (t) =>
    `https://www.fanaticscollect.com/en/search?q=${encodeURIComponent(`${t.player} ${t.set}`)}`,
  etsy: (t) => `https://www.etsy.com/search?q=${encodeURIComponent(`${t.player} ${t.set} card`)}`,
  amazon: (t) => `https://www.amazon.com/s?k=${encodeURIComponent(`${t.player} ${t.set} ${t.cardNumber}`)}`,
};

export function marketplaceSearchUrl(marketplace: MarketplaceId, terms: CardSearchTerms): string {
  const build = SEARCH_BUILDERS[marketplace];
  if (!build) return `https://www.google.com/search?q=${encodeURIComponent(terms.player)}`;
  return build(terms);
}

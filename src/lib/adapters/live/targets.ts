import {
  ScrapePayload,
  ScrapeTarget,
  defaultListingPredicate,
  extractListingsFromJson,
} from '@/src/lib/adapters/live/scrape';

const looksLikeListing = defaultListingPredicate;

/** Mercari embeds its search results as JSON inside the served HTML. */
export const mercariTarget: ScrapeTarget = {
  id: 'mercari',
  searchUrl: (query) =>
    `https://www.mercari.com/search?keyword=${encodeURIComponent(query || 'trading card')}&status=on_sale`,
  parse: (html) => extractListingsFromJson(html, looksLikeListing),
};

/** Depop serves an app shell; the product feed is embedded in a JSON blob. */
export const depopTarget: ScrapeTarget = {
  id: 'depop',
  searchUrl: (query) =>
    `https://www.depop.com/search/?q=${encodeURIComponent(query || 'trading card')}&sort_by=newest`,
  parse: (html) => extractListingsFromJson(html, looksLikeListing),
};

/** Poshmark renders with Redux state embedded in the page. */
export const poshmarkTarget: ScrapeTarget = {
  id: 'poshmark',
  searchUrl: (query) =>
    `https://www.poshmark.com/search?q=${encodeURIComponent(query || 'trading card')}&sort=recent`,
  parse: (html) => extractListingsFromJson(html, looksLikeListing),
};

/** Vinted exposes a public catalogue API once the page shell is rendered. */
export const vintedTarget: ScrapeTarget = {
  id: 'vinted',
  searchUrl: (query) =>
    `https://www.vinted.com/catalog?search_text=${encodeURIComponent(query || 'trading card')}&order=newest_first`,
  parse: (html) => extractListingsFromJson(html, looksLikeListing),
};

/** OfferUp embeds its listing feed in the initial payload. */
export const offerupTarget: ScrapeTarget = {
  id: 'offerup',
  searchUrl: (query) =>
    `https://www.offerup.com/search?q=${encodeURIComponent(query || 'trading card')}&sort=recent`,
  parse: (html) => extractListingsFromJson(html, looksLikeListing),
};

/** Whatnot embeds auction items in the page state. */
export const whatnotTarget: ScrapeTarget = {
  id: 'whatnot',
  searchUrl: (query) =>
    `https://www.whatnot.com/search?query=${encodeURIComponent(query || 'trading card')}&sort=new`,
  parse: (html) => extractListingsFromJson(html, looksLikeListing),
};

/** Facebook Marketplace requires a logged-in session, so only public groups work. */
export const facebookGroupsTarget: ScrapeTarget = {
  id: 'facebook-groups',
  searchUrl: (query) =>
    `https://www.facebook.com/search/groups/?q=${encodeURIComponent(query || 'trading cards')}`,
  parse: (html) => extractListingsFromJson(html, looksLikeListing),
};

export const SCRAPE_TARGETS: ScrapeTarget[] = [
  mercariTarget,
  depopTarget,
  poshmarkTarget,
  vintedTarget,
  offerupTarget,
  whatnotTarget,
  facebookGroupsTarget,
];

export function targetFor(id: string): ScrapeTarget | undefined {
  return SCRAPE_TARGETS.find((t) => t.id === id);
}

export type { ScrapePayload };

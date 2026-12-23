import { CATALOG } from '@/src/lib/catalog';
import { resolveQueryToCard } from '@/src/lib/queryMatch';
import { DeviceTarget } from '@/src/lib/adapters/device/types';
import { MarketplaceId } from '@/src/types';

/**
 * Search pages opened in the on-device WebView. These are the peer-to-peer
 * marketplaces that reject datacenter IPs, so they are only reachable from
 * the phone itself.
 */
export const DEVICE_TARGETS: Record<string, (query: string) => string> = {
  mercari: (query) =>
    `https://www.mercari.com/search?keyword=${encodeURIComponent(query || 'trading card')}&status=on_sale`,
  depop: (query) =>
    `https://www.depop.com/search/?q=${encodeURIComponent(query || 'trading card')}&sort_by=newest`,
  poshmark: (query) =>
    `https://www.poshmark.com/search?query=${encodeURIComponent(query || 'trading card')}&sort=recent`,
  vinted: (query) =>
    `https://www.vinted.com/catalog?search_text=${encodeURIComponent(query || 'trading card')}&order=newest_first`,
  offerup: (query) =>
    `https://www.offerup.com/search?q=${encodeURIComponent(query || 'trading card')}&sort=recent`,
  whatnot: (query) =>
    `https://www.whatnot.com/search?query=${encodeURIComponent(query || 'trading card')}&sort=new`,
  ebay: (query) =>
    `https://www.ebay.com/sch/i.html?_nkw=${encodeURIComponent(query || 'trading card')}&_sop=10`,
};

export const DEVICE_MARKETPLACES: MarketplaceId[] = [
  'mercari',
  'depop',
  'poshmark',
  'vinted',
  'offerup',
  'whatnot',
  'ebay',
];

/**
 * The card terms a scan searches for.
 *
 * A single generic term ("trading card") returns whatever the marketplace
 * decides to show, which is mostly noise. Instead the scan searches for the
 * cards the app actually tracks — the most liquid ones in the catalog — so
 * every captured listing is a card Card Edge can score.
 */
export function catalogTerms(limit: number): string[] {
  const bySet = new Map<string, typeof CATALOG>();
  for (const card of CATALOG) {
    const set = card.identity.set;
    const group = bySet.get(set) ?? [];
    group.push(card);
    bySet.set(set, group);
  }

  const groups = [...bySet.values()]
    .map((group) => group.sort((a, b) => b.liquidity - a.liquidity))
    .sort((a, b) => b[0].liquidity - a[0].liquidity);

  const terms: string[] = [];
  let round = 0;
  while (terms.length < limit && round < 10) {
    for (const group of groups) {
      if (terms.length >= limit) break;
      const card = group[round];
      if (!card) continue;
      const { player, year, set } = card.identity;
      terms.push(`${player} ${year} ${set}`);
    }
    round += 1;
  }
  return terms;
}

/**
 * Builds the list of pages to open: one page per marketplace for the search
 * text the user typed, plus the top catalog cards when the search is empty.
 *
 * The total number of pages is capped so a scan on a phone stays under a
 * minute instead of opening dozens of WebViews.
 */
export function deviceTargetsFor(
  marketplaces: MarketplaceId[],
  query: string,
  maxPages = 8
): DeviceTarget[] {
  const supported = marketplaces.filter((id) => DEVICE_TARGETS[id]);
  if (!supported.length) return [];

  const resolved = resolveQueryToCard(query);
  const terms: string[] = [];

  if (query.trim()) {
    // The canonical card name makes the marketplace search far more precise
    // than the wording the user typed ("wemby prizm" -> "Victor Wembanyama
    // 2023 Panini Prizm").
    if (resolved) {
      terms.push(`${resolved.player} ${resolved.year} ${resolved.set}`);
    } else {
      terms.push(query.trim());
    }
  } else {
    terms.push(...catalogTerms(4));
  }

  const targets: DeviceTarget[] = [];
  // Terms are the outer loop so every marketplace is visited before a second
  // term is opened — otherwise the first marketplace would eat the whole
  // page budget and the others would never be scanned.
  for (const term of terms) {
    for (const id of supported) {
      if (targets.length >= maxPages) return targets;
      targets.push({ id, url: DEVICE_TARGETS[id](term), term });
    }
  }
  return targets;
}

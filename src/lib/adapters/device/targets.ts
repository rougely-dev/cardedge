import { DeviceTarget } from '@/src/lib/adapters/device/types';
import { MarketplaceId } from '@/src/types';

/**
 * Search pages opened in the on-device WebView. These are the peer-to-peer
 * marketplaces that reject datacenter IPs, so they are only reachable from the
 * phone itself.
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
};

export const DEVICE_MARKETPLACES: MarketplaceId[] = [
  'mercari',
  'depop',
  'poshmark',
  'vinted',
  'offerup',
  'whatnot',
];

export function deviceTargetsFor(marketplaces: MarketplaceId[], query: string): DeviceTarget[] {
  return marketplaces
    .filter((id) => DEVICE_TARGETS[id])
    .map((id) => ({ id, url: DEVICE_TARGETS[id](query) }));
}

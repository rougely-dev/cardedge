import { gradingFromTitle } from '@/src/lib/adapters/live/scrape';
import { DeviceItem, DeviceRawListing } from '@/src/lib/adapters/device/types';
import { MarketplaceId } from '@/src/types';

/**
 * Turns the raw cards captured inside the marketplace page into the same
 * shape the server-side connectors produce.
 */
export function toRawListings(
  marketplace: MarketplaceId,
  items: DeviceItem[],
  pageUrl: string
): DeviceRawListing[] {
  const out: DeviceRawListing[] = [];
  const seen = new Set<string>();

  items.forEach((item, index) => {
    const title = (item.title ?? '').trim();
    const price = Number(item.price);
    if (!title || !Number.isFinite(price) || price <= 0) return;

    let url = item.url?.trim() ?? '';
    if (url && !/^https?:\/\//i.test(url)) {
      // Relative links captured from the page are resolved against the search
      // page that was opened.
      try {
        url = pageUrl ? new URL(url, pageUrl).toString() : '';
      } catch {
        url = '';
      }
    }
    if (!url) {
      // Without a link to the individual listing the search page is still a
      // working destination — never leave the listing without a URL.
      url = pageUrl;
    }
    if (!url) return;

    const key = `${url}|${title}|${price}`;
    if (seen.has(key)) return;
    seen.add(key);

    const { condition, grading } = gradingFromTitle(title);

    out.push({
      id: `device_${marketplace}_${index}_${Math.abs(hash(title + url))}`,
      marketplace,
      title,
      description: title,
      price,
      shipping: 0,
      url,
      seller: item.seller?.trim() || 'Marketplace seller',
      sellerRating: 0,
      sellerSales: 0,
      condition,
      grading,
      photoQuality: 'phone',
      hasFrontPhoto: true,
      hasBackPhoto: false,
      listedAt: new Date().toISOString(),
      watchers: 0,
      location: '',
      linkKind: item.linkKind ?? linkKindOf(url),
    });
  });

  return out;
}

/**
 * True when the URL points at one specific listing rather than at a search
 * results page. Only an item link is a real link to the thing being bought.
 */
export function linkKindOf(url: string): 'item' | 'search' {
  if (!url) return 'search';
  if (/ebay\.com\/itm/i.test(url)) return 'item';
  if (/\/(item|items|listing|listings|product|products|itm|pm|auction)\//i.test(url)) {
    return 'item';
  }
  return 'search';
}

function hash(value: string): number {
  let h = 0;
  for (let i = 0; i < value.length; i++) {
    h = (h << 5) - h + value.charCodeAt(i);
    h |= 0;
  }
  return h;
}

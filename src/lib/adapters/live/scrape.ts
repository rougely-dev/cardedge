import { RawListing } from '@/src/lib/adapters/types';
import { fetchMarketplaceHtml, ProxyConfig } from '@/src/lib/adapters/live/http';
import { extractListingsFromHtml } from '@/src/lib/adapters/live/extract';
import { Grading, MarketplaceId } from '@/src/types';

export interface ScrapeTarget {
  id: MarketplaceId;
  /** Builds the marketplace search URL for a query. */
  searchUrl: (query: string) => string;
}

const GRADE_PATTERNS: { pattern: RegExp; grader: Grading['grader'] }[] = [
  { pattern: /\bPSA\s*(\d{1,2}(?:\.\d)?)\b/i, grader: 'PSA' },
  { pattern: /\bBGS\s*(\d{1,2}(?:\.\d)?)\b/i, grader: 'BGS' },
  { pattern: /\bCGC\s*(\d{1,2}(?:\.\d)?)\b/i, grader: 'CGC' },
  { pattern: /\bSGC\s*(\d{1,2}(?:\.\d)?)\b/i, grader: 'SGC' },
];

export function gradingFromTitle(title: string): { condition: 'raw' | 'graded'; grading: Grading } {
  for (const { pattern, grader } of GRADE_PATTERNS) {
    const match = pattern.exec(title);
    if (match) {
      const raw = Number.parseFloat(match[1]);
      if (!Number.isNaN(raw)) {
        return {
          condition: 'graded',
          grading: {
            grader,
            grade: Math.floor(raw),
            sub: raw % 1 ? String(Math.round((raw % 1) * 10)) : undefined,
          },
        };
      }
    }
  }
  return { condition: 'raw', grading: { grader: 'Raw' } };
}

/** Resolves a relative marketplace path against the page it was found on. */
function absoluteUrl(path: string | undefined, pageUrl: string): string {
  if (!path) return pageUrl;
  try {
    return new URL(path, pageUrl).toString();
  } catch {
    return pageUrl;
  }
}

/**
 * Scrapes a marketplace search page through the proxy layer and maps the
 * extracted listings onto the connector contract.
 */
export async function scrapeTarget(
  target: ScrapeTarget,
  query: string,
  options: { limit?: number; proxy?: ProxyConfig } = {}
): Promise<RawListing[]> {
  const url = target.searchUrl(query);
  const html = await fetchMarketplaceHtml(url, { render: true, proxy: options.proxy });
  const items = extractListingsFromHtml(html, url);
  const limit = options.limit ?? 40;

  return items.slice(0, limit).map((item, index) => {
    const { condition, grading } = gradingFromTitle(item.title);
    const sellerRaw = item.raw?.seller ?? item.raw?.shop ?? item.raw?.username;
    let seller = 'Marketplace seller';
    if (typeof sellerRaw === 'string') {
      seller = sellerRaw;
    } else if (sellerRaw && typeof sellerRaw === 'object') {
      const nested = sellerRaw as Record<string, unknown>;
      const name = nested.username ?? nested.shop_name ?? nested.name;
      if (typeof name === 'string') seller = name;
    }

    return {
      id: `${target.id}_live_${index}`,
      marketplace: target.id,
      title: item.title,
      description: item.title,
      price: item.price,
      shipping: item.shipping ?? 0,
      url: absoluteUrl(item.url, url),
      seller,
      sellerRating: 0,
      sellerSales: 0,
      condition,
      grading,
      photoQuality: 'phone',
      hasFrontPhoto: true,
      hasBackPhoto: false,
      listedAt: new Date().toISOString(),
      watchers: 0,
      location: typeof item.raw?.location === 'string' ? item.raw.location : '',
    };
  });
}
